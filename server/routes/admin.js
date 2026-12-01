import express from 'express'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { db, getSessionSecret, getSettings, mapArtwork, mapCollection, mapLayout, mapRequest, uniqueSlug } from '../db.js'
import { hashPassword, parseCookies, rateLimit, signToken, verifyPassword, verifyToken } from '../auth.js'
import { deleteImage, saveImage, uploader } from '../images.js'
import { IS_PROD } from '../config.js'
import { str } from './public.js'

export const adminApi = express.Router()

const COOKIE = 'sv_admin'
const SESSION_DAYS = 14
const secret = getSessionSecret()

function setSession(res, admin, req) {
  const token = signToken(secret, { uid: admin.id, v: admin.token_version, exp: Date.now() + SESSION_DAYS * 864e5 })
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD && req.secure,
    maxAge: SESSION_DAYS * 864e5,
    path: '/',
  })
}

// Block cross-site form posts (defence in depth on top of SameSite cookies)
adminApi.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next()
  const origin = req.get('origin')
  if (origin) {
    try {
      if (new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'Cross-site request blocked' })
    } catch {
      return res.status(403).json({ error: 'Bad origin' })
    }
  }
  next()
})

// ---------- Auth ----------
adminApi.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }), (req, res) => {
  const email = str(req.body?.email, 160).toLowerCase()
  const password = String(req.body?.password ?? '')
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email)
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }
  setSession(res, admin, req)
  res.json({ email: admin.email, mustChange: Boolean(admin.must_change) })
})

adminApi.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE, { path: '/' })
  res.json({ ok: true })
})

function requireAdmin(req, res, next) {
  const payload = verifyToken(secret, parseCookies(req.headers.cookie)[COOKIE])
  const admin = payload && db.prepare('SELECT * FROM admins WHERE id = ?').get(payload.uid)
  if (!admin || admin.token_version !== payload.v) return res.status(401).json({ error: 'Please sign in.' })
  req.admin = admin
  next()
}

adminApi.use(requireAdmin)

adminApi.get('/me', (req, res) => {
  res.json({ email: req.admin.email, mustChange: Boolean(req.admin.must_change) })
})

adminApi.post('/password', (req, res) => {
  const current = String(req.body?.current ?? '')
  const next = String(req.body?.next ?? '')
  const email = str(req.body?.email, 160).toLowerCase() || req.admin.email
  if (!verifyPassword(current, req.admin.password_hash)) return res.status(400).json({ error: 'Your current password is incorrect.' })
  if (next.length < 8) return res.status(400).json({ error: 'Use at least 8 characters for the new password.' })
  if (!email.includes('@')) return res.status(400).json({ error: 'Enter a valid email.' })
  db.prepare('UPDATE admins SET email = ?, password_hash = ?, must_change = 0, token_version = token_version + 1 WHERE id = ?').run(
    email,
    hashPassword(next),
    req.admin.id,
  )
  setSession(res, db.prepare('SELECT * FROM admins WHERE id = ?').get(req.admin.id), req)
  res.json({ ok: true, email })
})

// ---------- Dashboard ----------
adminApi.get('/stats', (_req, res) => {
  const one = (sql) => db.prepare(sql).get().n
  res.json({
    artworks: one('SELECT COUNT(*) AS n FROM artworks WHERE published = 1'),
    drafts: one('SELECT COUNT(*) AS n FROM artworks WHERE published = 0'),
    collections: one('SELECT COUNT(*) AS n FROM collections'),
    newRequests: one("SELECT COUNT(*) AS n FROM requests WHERE status = 'new'"),
    orders: one("SELECT COUNT(*) AS n FROM requests WHERE type = 'order'"),
    recent: db.prepare('SELECT * FROM requests ORDER BY id DESC LIMIT 6').all().map(mapRequest),
  })
})

// ---------- Uploads ----------
adminApi.post('/upload', uploader(12, 25).array('files', 12), async (req, res) => {
  const files = req.files ?? []
  if (!files.length) return res.status(400).json({ error: 'No images received. Use JPG, PNG or WebP files under 25 MB.' })
  const urls = []
  for (const f of files) {
    try {
      urls.push(await saveImage(f.buffer))
    } catch {
      return res.status(400).json({ error: `"${f.originalname}" could not be read as an image.` })
    }
  }
  res.json({ urls })
})

/** Remove uploaded files that are no longer referenced anywhere. */
function cleanupImages(urls) {
  for (const url of urls) {
    if (!url?.startsWith('/uploads/')) continue
    const like = `%${url}%`
    const used =
      db.prepare('SELECT 1 FROM artworks WHERE images LIKE ? LIMIT 1').get(like) || db.prepare('SELECT 1 FROM collections WHERE cover = ? LIMIT 1').get(url)
    if (!used) deleteImage(url)
  }
}

const cleanImages = (list) =>
  Array.isArray(list) ? list.filter((u) => typeof u === 'string' && /^(\/uploads\/|\/art\/|https:\/\/)/.test(u)).slice(0, 12) : []
const idOrNull = (v) => (v === null || v === '' || v === undefined ? null : Number.isInteger(Number(v)) ? Number(v) : null)

// ---------- Artworks ----------
const ARTWORK_SELECT = `SELECT a.*, c.slug AS collection_slug, c.name AS collection_name FROM artworks a LEFT JOIN collections c ON c.id = a.collection_id`

adminApi.get('/artworks', (_req, res) => {
  res.json(db.prepare(`${ARTWORK_SELECT} ORDER BY a.sort, a.id DESC`).all().map(mapArtwork))
})

adminApi.get('/artworks/:id', (req, res) => {
  const art = mapArtwork(db.prepare(`${ARTWORK_SELECT} WHERE a.id = ?`).get(req.params.id))
  if (!art) return res.status(404).json({ error: 'Not found' })
  res.json(art)
})

function artworkFields(body, existing) {
  const merged = { ...existing, ...body }
  const title = str(merged.title, 160)
  if (!title) throw new Error('Give the artwork a title.')
  return {
    title,
    code: str(merged.code, 40),
    collection_id: idOrNull(merged.collection_id),
    description: str(merged.description, 4000),
    images: JSON.stringify(cleanImages(merged.images)),
    layout_id: idOrNull(merged.layout_id),
    featured: merged.featured ? 1 : 0,
    badge: str(merged.badge, 30),
    published: merged.published === false || merged.published === 0 ? 0 : 1,
    sort: Number.isFinite(Number(merged.sort)) ? Math.round(Number(merged.sort)) : 0,
  }
}

adminApi.post('/artworks', (req, res) => {
  let f
  try {
    f = artworkFields(req.body ?? {}, {})
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  // New pieces go to the top of the gallery unless a position was given
  if (req.body?.sort === undefined) f.sort = (db.prepare('SELECT MIN(sort) AS m FROM artworks').get().m ?? 0) - 1
  const slug = uniqueSlug('artworks', str(req.body?.slug, 80) || f.title)
  const id = db
    .prepare(
      `INSERT INTO artworks (slug, title, code, collection_id, description, images, layout_id, featured, badge, published, sort)
       VALUES (@slug, @title, @code, @collection_id, @description, @images, @layout_id, @featured, @badge, @published, @sort)`,
    )
    .run({ ...f, slug }).lastInsertRowid
  res.status(201).json(mapArtwork(db.prepare(`${ARTWORK_SELECT} WHERE a.id = ?`).get(id)))
})

adminApi.patch('/artworks/:id', (req, res) => {
  const existing = mapArtwork(db.prepare('SELECT * FROM artworks WHERE id = ?').get(req.params.id))
  if (!existing) return res.status(404).json({ error: 'Not found' })
  let f
  try {
    f = artworkFields(req.body ?? {}, existing)
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  const slug = req.body?.slug ? uniqueSlug('artworks', str(req.body.slug, 80), existing.id) : existing.slug
  db.prepare(
    `UPDATE artworks SET slug=@slug, title=@title, code=@code, collection_id=@collection_id, description=@description, images=@images,
     layout_id=@layout_id, featured=@featured, badge=@badge, published=@published, sort=@sort, updated_at=datetime('now') WHERE id=@id`,
  ).run({ ...f, slug, id: existing.id })
  const removed = existing.images.filter((u) => !JSON.parse(f.images).includes(u))
  cleanupImages(removed)
  res.json(mapArtwork(db.prepare(`${ARTWORK_SELECT} WHERE a.id = ?`).get(existing.id)))
})

adminApi.delete('/artworks/:id', (req, res) => {
  const existing = mapArtwork(db.prepare('SELECT * FROM artworks WHERE id = ?').get(req.params.id))
  if (!existing) return res.status(404).json({ error: 'Not found' })
  db.prepare('DELETE FROM artworks WHERE id = ?').run(existing.id)
  cleanupImages(existing.images)
  res.json({ ok: true })
})

// ---------- Collections ----------
adminApi.get('/collections', (_req, res) => {
  const counts = Object.fromEntries(db.prepare('SELECT collection_id, COUNT(*) AS n FROM artworks GROUP BY collection_id').all().map((r) => [r.collection_id, r.n]))
  res.json(db.prepare('SELECT * FROM collections ORDER BY sort, id').all().map((c) => ({ ...mapCollection(c), count: counts[c.id] ?? 0 })))
})

function collectionFields(body, existing = {}) {
  const m = { ...existing, ...body }
  const name = str(m.name, 120)
  if (!name) throw new Error('Give the collection a name.')
  return {
    name,
    tagline: str(m.tagline, 160),
    description: str(m.description, 2000),
    styles: JSON.stringify((Array.isArray(m.styles) ? m.styles : []).map((s) => str(s, 60)).filter(Boolean).slice(0, 12)),
    cover: typeof m.cover === 'string' && /^(\/uploads\/|\/art\/|https:\/\/)/.test(m.cover) ? m.cover : '',
    sort: Number.isFinite(Number(m.sort)) ? Math.round(Number(m.sort)) : 0,
  }
}

adminApi.post('/collections', (req, res) => {
  let f
  try {
    f = collectionFields(req.body ?? {})
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  if (req.body?.sort === undefined) f.sort = (db.prepare('SELECT MAX(sort) AS m FROM collections').get().m ?? 0) + 1
  const slug = uniqueSlug('collections', str(req.body?.slug, 80) || f.name)
  const id = db
    .prepare('INSERT INTO collections (slug, name, tagline, description, styles, cover, sort) VALUES (@slug, @name, @tagline, @description, @styles, @cover, @sort)')
    .run({ ...f, slug }).lastInsertRowid
  res.status(201).json(mapCollection(db.prepare('SELECT * FROM collections WHERE id = ?').get(id)))
})

adminApi.patch('/collections/:id', (req, res) => {
  const existing = mapCollection(db.prepare('SELECT * FROM collections WHERE id = ?').get(req.params.id))
  if (!existing) return res.status(404).json({ error: 'Not found' })
  let f
  try {
    f = collectionFields(req.body ?? {}, existing)
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  const slug = req.body?.slug ? uniqueSlug('collections', str(req.body.slug, 80), existing.id) : existing.slug
  db.prepare('UPDATE collections SET slug=@slug, name=@name, tagline=@tagline, description=@description, styles=@styles, cover=@cover, sort=@sort WHERE id=@id').run({
    ...f,
    slug,
    id: existing.id,
  })
  if (existing.cover !== f.cover) cleanupImages([existing.cover])
  res.json(mapCollection(db.prepare('SELECT * FROM collections WHERE id = ?').get(existing.id)))
})

adminApi.delete('/collections/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM collections WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Not found' })
  db.prepare('DELETE FROM collections WHERE id = ?').run(existing.id) // artworks keep living, without a collection
  cleanupImages([existing.cover])
  res.json({ ok: true })
})

// ---------- Layouts, sizes & prices ----------
const SHAPES = ['single', 'double', 'triple', 'grid4', 'five']

function layoutFields(body, existing = {}) {
  const m = { ...existing, ...body }
  const name = str(m.name, 120)
  if (!name) throw new Error('Give the layout a name.')
  const sizes = (Array.isArray(m.sizes) ? m.sizes : [])
    .map((s) => ({
      w: Math.round(Number(s.w) * 10) / 10,
      h: Math.round(Number(s.h) * 10) / 10,
      price: s.price === null || s.price === '' || s.price === undefined ? null : Math.max(0, Math.round(Number(s.price))),
    }))
    .filter((s) => s.w > 0 && s.h > 0 && (s.price === null || Number.isFinite(s.price)))
    .slice(0, 12)
  if (!sizes.length) throw new Error('Add at least one size.')
  return {
    name,
    shape: SHAPES.includes(m.shape) ? m.shape : 'single',
    measure: m.measure === 'panel' ? 'panel' : 'overall',
    sizes: JSON.stringify(sizes),
    active: m.active === false || m.active === 0 ? 0 : 1,
    sort: Number.isFinite(Number(m.sort)) ? Math.round(Number(m.sort)) : 0,
  }
}

adminApi.get('/layouts', (_req, res) => {
  res.json(db.prepare('SELECT * FROM layouts ORDER BY sort, id').all().map(mapLayout))
})

adminApi.post('/layouts', (req, res) => {
  let f
  try {
    f = layoutFields(req.body ?? {})
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  if (req.body?.sort === undefined) f.sort = (db.prepare('SELECT MAX(sort) AS m FROM layouts').get().m ?? 0) + 1
  const id = db
    .prepare('INSERT INTO layouts (slug, name, shape, measure, sizes, active, sort) VALUES (@slug, @name, @shape, @measure, @sizes, @active, @sort)')
    .run({ ...f, slug: uniqueSlug('layouts', f.name) }).lastInsertRowid
  res.status(201).json(mapLayout(db.prepare('SELECT * FROM layouts WHERE id = ?').get(id)))
})

adminApi.patch('/layouts/:id', (req, res) => {
  const existing = mapLayout(db.prepare('SELECT * FROM layouts WHERE id = ?').get(req.params.id))
  if (!existing) return res.status(404).json({ error: 'Not found' })
  let f
  try {
    f = layoutFields(req.body ?? {}, existing)
  } catch (e) {
    return res.status(400).json({ error: e.message })
  }
  db.prepare('UPDATE layouts SET name=@name, shape=@shape, measure=@measure, sizes=@sizes, active=@active, sort=@sort WHERE id=@id').run({ ...f, id: existing.id })
  res.json(mapLayout(db.prepare('SELECT * FROM layouts WHERE id = ?').get(existing.id)))
})

adminApi.delete('/layouts/:id', (req, res) => {
  db.prepare('DELETE FROM layouts WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ---------- Orders & enquiries ----------
const STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled']

adminApi.get('/requests', (_req, res) => {
  res.json(db.prepare('SELECT * FROM requests ORDER BY id DESC LIMIT 1000').all().map(mapRequest))
})

adminApi.patch('/requests/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Not found' })
  const status = STATUSES.includes(req.body?.status) ? req.body.status : existing.status
  const note = req.body?.admin_note !== undefined ? str(req.body.admin_note, 2000) : existing.admin_note
  db.prepare("UPDATE requests SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?").run(status, note, existing.id)
  res.json(mapRequest(db.prepare('SELECT * FROM requests WHERE id = ?').get(existing.id)))
})

adminApi.delete('/requests/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Not found' })
  db.prepare('DELETE FROM requests WHERE id = ?').run(existing.id)
  if (existing.image) deleteImage(existing.image)
  res.json({ ok: true })
})

// ---------- Settings ----------
const SETTING_KEYS = [
  'businessName', 'tagline', 'intro', 'phone', 'whatsapp', 'email', 'address', 'hours',
  'facebook', 'instagram', 'tiktok', 'announcement', 'deliveryNote', 'paymentNote',
]

adminApi.get('/settings', (_req, res) => res.json(getSettings()))

adminApi.put('/settings', (req, res) => {
  const current = getSettings()
  for (const k of SETTING_KEYS) if (typeof req.body?.[k] === 'string') current[k] = str(req.body[k], 600)
  db.prepare("UPDATE settings SET value = ? WHERE key = 'site'").run(JSON.stringify(current))
  res.json(current)
})

// ---------- Backup ----------
adminApi.get('/backup', async (_req, res) => {
  const file = path.join(os.tmpdir(), `sunview-backup-${Date.now()}.db`)
  await db.backup(file)
  res.download(file, `sunview-backup-${new Date().toISOString().slice(0, 10)}.db`, () => fs.rm(file, { force: true }, () => {}))
})
