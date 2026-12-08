import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { getSettings, mapArtwork, mapCollection, mapLayout, mapRequest, rateLimit, SETTING_KEYS, str, uniqueSlug, type App, type ArtOption, type Ctx, type Env } from './lib'
import { ensureAdmin, findAdmin, getSessionSecret, hashPassword, signToken, verifyPassword, verifyToken } from './auth'
import { deleteImage, saveImagePair } from './images'
import { visitorsAdmin } from './visitors'

export const adminApi = new Hono<App>()

const COOKIE = 'sv_admin'
const SESSION_DAYS = 14

async function startSession(c: Ctx, admin: { id: number; token_version: number }) {
  const token = await signToken(await getSessionSecret(c.env), { uid: admin.id, v: admin.token_version, exp: Date.now() + SESSION_DAYS * 864e5 })
  setCookie(c, COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: new URL(c.req.url).protocol === 'https:',
    maxAge: SESSION_DAYS * 86400,
    path: '/',
  })
}

class BadRequest extends Error {}
adminApi.onError((err, c) => {
  if (err instanceof BadRequest) return c.json({ error: err.message }, 400)
  console.error(err)
  return c.json({ error: 'Something went wrong on our side. Please try again.' }, 500)
})

// Block cross-site form posts (defence in depth on top of SameSite cookies)
adminApi.use(async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
    const origin = c.req.header('origin')
    if (origin) {
      try {
        if (new URL(origin).host !== new URL(c.req.url).host) return c.json({ error: 'Cross-site request blocked' }, 403)
      } catch {
        return c.json({ error: 'Bad origin' }, 403)
      }
    }
  }
  await next()
})

// ---------- Auth ----------
adminApi.post('/login', rateLimit(15 * 60 * 1000, 10), async (c) => {
  await ensureAdmin(c.env)
  const body = await c.req.json().catch(() => ({}))
  const email = str(body.email, 160).toLowerCase()
  const admin = await c.env.DB.prepare('SELECT * FROM admins WHERE email = ?').bind(email).first<{ id: number; email: string; password_hash: string; token_version: number; must_change: number }>()
  if (!admin || !(await verifyPassword(String(body.password ?? ''), admin.password_hash))) {
    return c.json({ error: 'Incorrect email or password.' }, 401)
  }
  await startSession(c, admin)
  return c.json({ email: admin.email, mustChange: Boolean(admin.must_change) })
})

adminApi.post('/logout', (c) => {
  deleteCookie(c, COOKIE, { path: '/' })
  return c.json({ ok: true })
})

// Everything below needs a signed-in admin
adminApi.use(async (c, next) => {
  const payload = await verifyToken(await getSessionSecret(c.env), getCookie(c, COOKIE))
  const admin = payload ? await findAdmin(c.env, payload.uid) : null
  if (!admin || !payload || admin.token_version !== payload.v) return c.json({ error: 'Please sign in.' }, 401)
  c.set('admin', admin)
  await next()
})

adminApi.get('/me', (c) => {
  const a = c.get('admin')
  return c.json({ email: a.email, mustChange: Boolean(a.must_change) })
})

adminApi.post('/password', async (c) => {
  const admin = c.get('admin')
  const body = await c.req.json().catch(() => ({}))
  const next = String(body.next ?? '')
  const email = str(body.email, 160).toLowerCase() || admin.email
  if (!(await verifyPassword(String(body.current ?? ''), admin.password_hash))) throw new BadRequest('Your current password is incorrect.')
  if (next.length < 8) throw new BadRequest('Use at least 8 characters for the new password.')
  if (!email.includes('@')) throw new BadRequest('Enter a valid email.')
  await c.env.DB.prepare('UPDATE admins SET email = ?, password_hash = ?, must_change = 0, token_version = token_version + 1 WHERE id = ?')
    .bind(email, await hashPassword(next), admin.id)
    .run()
  const updated = await findAdmin(c.env, admin.id)
  if (updated) await startSession(c, updated)
  return c.json({ ok: true, email })
})

// ---------- Dashboard ----------
adminApi.get('/stats', async (c) => {
  const db = c.env.DB
  const one = async (sql: string) => (await db.prepare(sql).first<{ n: number }>())?.n ?? 0
  const [artworks, drafts, collections, newRequests, orders, recent] = await Promise.all([
    one('SELECT COUNT(*) AS n FROM artworks WHERE published = 1'),
    one('SELECT COUNT(*) AS n FROM artworks WHERE published = 0'),
    one('SELECT COUNT(*) AS n FROM collections'),
    one("SELECT COUNT(*) AS n FROM requests WHERE status = 'new'"),
    one("SELECT COUNT(*) AS n FROM requests WHERE type = 'order'"),
    db.prepare('SELECT * FROM requests ORDER BY id DESC LIMIT 6').all(),
  ])
  return c.json({ artworks, drafts, collections, newRequests, orders, recent: recent.results.map(mapRequest) })
})

// ---------- Uploads (already resized in the browser: "image" + "thumb") ----------
adminApi.post('/upload', async (c) => {
  const form = await c.req.formData().catch(() => null)
  if (!form?.get('image')) throw new BadRequest('No images received. Use JPG, PNG or WebP files under 25 MB.')
  try {
    return c.json({ url: await saveImagePair(c.env, form.get('image'), form.get('thumb'), '', form.get('share')) })
  } catch (e) {
    throw new BadRequest((e as Error).message)
  }
})

/** Remove uploaded files that are no longer used by any artwork or collection. */
async function cleanupImages(env: Env, urls: string[]) {
  for (const url of urls) {
    if (!url?.startsWith('/uploads/')) continue
    const used =
      (await env.DB.prepare('SELECT 1 AS x FROM artworks WHERE images LIKE ? LIMIT 1').bind(`%${url}%`).first()) ||
      (await env.DB.prepare('SELECT 1 AS x FROM collections WHERE cover = ? LIMIT 1').bind(url).first())
    if (!used) await deleteImage(env, url)
  }
}

const IMAGE_URL = /^(\/uploads\/|\/art\/|https:\/\/)/
const cleanImages = (list: unknown) => (Array.isArray(list) ? list.filter((u): u is string => typeof u === 'string' && IMAGE_URL.test(u)).slice(0, 12) : [])
/** [{ layout, sizes: [[w, h], ...] }] — the layouts and sizes an artwork is sold in. */
const cleanOptions = (list: unknown): ArtOption[] =>
  (Array.isArray(list) ? list : [])
    .slice(0, 30)
    .map((o: { layout?: unknown; sizes?: unknown }) => ({
      layout: Number(o?.layout),
      sizes: (Array.isArray(o?.sizes) ? o.sizes : [])
        .slice(0, 20)
        .map((s: unknown) => (Array.isArray(s) ? [Number(s[0]), Number(s[1])] : [0, 0]) as [number, number])
        .filter(([w, h]) => w > 0 && h > 0 && w < 1000 && h < 1000),
    }))
    .filter((o) => Number.isInteger(o.layout) && o.layout > 0 && o.sizes.length)
const idOrNull = (v: unknown) => (v === null || v === '' || v === undefined ? null : Number.isInteger(Number(v)) ? Number(v) : null)
const int = (v: unknown, fallback = 0) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : fallback)

// ---------- Artworks ----------
const ARTWORK_SELECT = `SELECT a.*, c.slug AS collection_slug, c.name AS collection_name FROM artworks a LEFT JOIN collections c ON c.id = a.collection_id`
const getArtwork = async (env: Env, id: number | string) => mapArtwork(await env.DB.prepare(`${ARTWORK_SELECT} WHERE a.id = ?`).bind(id).first())

adminApi.get('/artworks', async (c) => {
  const { results } = await c.env.DB.prepare(`${ARTWORK_SELECT} ORDER BY a.sort, a.id DESC`).all()
  return c.json(results.map(mapArtwork))
})

adminApi.get('/artworks/:id', async (c) => {
  const art = await getArtwork(c.env, c.req.param('id'))
  return art ? c.json(art) : c.json({ error: 'Not found' }, 404)
})

function artworkFields(body: Record<string, unknown>, existing: Record<string, unknown> = {}) {
  const m = { ...existing, ...body }
  const title = str(m.title, 160)
  if (!title) throw new BadRequest('Give the artwork a title.')
  return {
    title,
    code: str(m.code, 40),
    collection_id: idOrNull(m.collection_id),
    description: str(m.description, 4000),
    images: JSON.stringify(cleanImages(m.images)),
    layout_id: idOrNull(m.layout_id),
    options: JSON.stringify(cleanOptions(m.options)),
    featured: m.featured ? 1 : 0,
    badge: str(m.badge, 30),
    published: m.published === false || m.published === 0 ? 0 : 1,
    sort: int(m.sort),
  }
}

adminApi.post('/artworks', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const f = artworkFields(body)
  // New pieces go to the top of the gallery unless a position was given
  if (body.sort === undefined) f.sort = ((await c.env.DB.prepare('SELECT MIN(sort) AS m FROM artworks').first<{ m: number | null }>())?.m ?? 0) - 1
  const slug = await uniqueSlug(c.env.DB, 'artworks', str(body.slug, 80) || f.title)
  const res = await c.env.DB.prepare(
    'INSERT INTO artworks (slug, title, code, collection_id, description, images, layout_id, options, featured, badge, published, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
  )
    .bind(slug, f.title, f.code, f.collection_id, f.description, f.images, f.layout_id, f.options, f.featured, f.badge, f.published, f.sort)
    .run()
  return c.json(await getArtwork(c.env, res.meta.last_row_id), 201)
})

adminApi.patch('/artworks/:id', async (c) => {
  const existing = mapArtwork(await c.env.DB.prepare('SELECT * FROM artworks WHERE id = ?').bind(c.req.param('id')).first())
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => ({}))
  const f = artworkFields(body, existing)
  const slug = body.slug ? await uniqueSlug(c.env.DB, 'artworks', str(body.slug, 80), existing.id as number) : (existing.slug as string)
  await c.env.DB.prepare(
    `UPDATE artworks SET slug=?, title=?, code=?, collection_id=?, description=?, images=?, layout_id=?, options=?, featured=?, badge=?, published=?, sort=?, updated_at=datetime('now') WHERE id=?`,
  )
    .bind(slug, f.title, f.code, f.collection_id, f.description, f.images, f.layout_id, f.options, f.featured, f.badge, f.published, f.sort, existing.id)
    .run()
  const kept = JSON.parse(f.images) as string[]
  c.executionCtx.waitUntil(cleanupImages(c.env, existing.images.filter((u) => !kept.includes(u))))
  return c.json(await getArtwork(c.env, existing.id as number))
})

adminApi.delete('/artworks/:id', async (c) => {
  const existing = mapArtwork(await c.env.DB.prepare('SELECT * FROM artworks WHERE id = ?').bind(c.req.param('id')).first())
  if (!existing) return c.json({ error: 'Not found' }, 404)
  await c.env.DB.prepare('DELETE FROM artworks WHERE id = ?').bind(existing.id).run()
  c.executionCtx.waitUntil(cleanupImages(c.env, existing.images))
  return c.json({ ok: true })
})

// ---------- Collections ----------
adminApi.get('/collections', async (c) => {
  const [counts, cols] = await Promise.all([
    c.env.DB.prepare('SELECT collection_id, COUNT(*) AS n FROM artworks GROUP BY collection_id').all<{ collection_id: number; n: number }>(),
    c.env.DB.prepare('SELECT * FROM collections ORDER BY sort, id').all(),
  ])
  const byCol = Object.fromEntries(counts.results.map((r) => [r.collection_id, r.n]))
  return c.json(cols.results.map((r) => ({ ...mapCollection(r), count: byCol[r.id as number] ?? 0 })))
})

function collectionFields(body: Record<string, unknown>, existing: Record<string, unknown> = {}) {
  const m = { ...existing, ...body }
  const name = str(m.name, 120)
  if (!name) throw new BadRequest('Give the collection a name.')
  return {
    name,
    tagline: str(m.tagline, 160),
    description: str(m.description, 2000),
    styles: JSON.stringify((Array.isArray(m.styles) ? m.styles : []).map((s) => str(s, 60)).filter(Boolean).slice(0, 12)),
    cover: typeof m.cover === 'string' && IMAGE_URL.test(m.cover) ? m.cover : '',
    sort: int(m.sort),
  }
}

adminApi.post('/collections', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const f = collectionFields(body)
  if (body.sort === undefined) f.sort = ((await c.env.DB.prepare('SELECT MAX(sort) AS m FROM collections').first<{ m: number | null }>())?.m ?? 0) + 1
  const slug = await uniqueSlug(c.env.DB, 'collections', str(body.slug, 80) || f.name)
  const res = await c.env.DB.prepare('INSERT INTO collections (slug, name, tagline, description, styles, cover, sort) VALUES (?,?,?,?,?,?,?)')
    .bind(slug, f.name, f.tagline, f.description, f.styles, f.cover, f.sort)
    .run()
  return c.json(mapCollection(await c.env.DB.prepare('SELECT * FROM collections WHERE id = ?').bind(res.meta.last_row_id).first()), 201)
})

adminApi.patch('/collections/:id', async (c) => {
  const existing = mapCollection(await c.env.DB.prepare('SELECT * FROM collections WHERE id = ?').bind(c.req.param('id')).first())
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => ({}))
  const f = collectionFields(body, existing)
  const slug = body.slug ? await uniqueSlug(c.env.DB, 'collections', str(body.slug, 80), existing.id as number) : (existing.slug as string)
  await c.env.DB.prepare('UPDATE collections SET slug=?, name=?, tagline=?, description=?, styles=?, cover=?, sort=? WHERE id=?')
    .bind(slug, f.name, f.tagline, f.description, f.styles, f.cover, f.sort, existing.id)
    .run()
  if (existing.cover !== f.cover) c.executionCtx.waitUntil(cleanupImages(c.env, [existing.cover as string]))
  return c.json(mapCollection(await c.env.DB.prepare('SELECT * FROM collections WHERE id = ?').bind(existing.id).first()))
})

adminApi.delete('/collections/:id', async (c) => {
  const existing = await c.env.DB.prepare('SELECT * FROM collections WHERE id = ?').bind(c.req.param('id')).first<{ id: number; cover: string }>()
  if (!existing) return c.json({ error: 'Not found' }, 404)
  // Artworks stay on the site, just without a collection
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE artworks SET collection_id = NULL WHERE collection_id = ?').bind(existing.id),
    c.env.DB.prepare('DELETE FROM collections WHERE id = ?').bind(existing.id),
  ])
  c.executionCtx.waitUntil(cleanupImages(c.env, [existing.cover]))
  return c.json({ ok: true })
})

// ---------- Layouts, sizes & prices ----------
const SHAPES = ['single', 'double', 'triple', 'grid4', 'five', 'stack3', 'column4', 'grid9']

function layoutFields(body: Record<string, unknown>, existing: Record<string, unknown> = {}) {
  const m = { ...existing, ...body }
  const name = str(m.name, 120)
  if (!name) throw new BadRequest('Give the layout a name.')
  const sizes = (Array.isArray(m.sizes) ? m.sizes : [])
    .map((s: Record<string, unknown>) => ({
      w: Math.round(Number(s.w) * 10) / 10,
      h: Math.round(Number(s.h) * 10) / 10,
      price: s.price === null || s.price === '' || s.price === undefined ? null : Math.max(0, Math.round(Number(s.price))),
    }))
    .filter((s) => s.w > 0 && s.h > 0 && (s.price === null || Number.isFinite(s.price)))
    .slice(0, 12)
  if (!sizes.length) throw new BadRequest('Add at least one size.')
  return {
    name,
    shape: SHAPES.includes(m.shape as string) ? (m.shape as string) : 'single',
    measure: m.measure === 'panel' ? 'panel' : 'overall',
    sizes: JSON.stringify(sizes),
    active: m.active === false || m.active === 0 ? 0 : 1,
    sort: int(m.sort),
  }
}

adminApi.get('/layouts', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM layouts ORDER BY sort, id').all()
  return c.json(results.map(mapLayout))
})

adminApi.post('/layouts', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const f = layoutFields(body)
  if (body.sort === undefined) f.sort = ((await c.env.DB.prepare('SELECT MAX(sort) AS m FROM layouts').first<{ m: number | null }>())?.m ?? 0) + 1
  const slug = await uniqueSlug(c.env.DB, 'layouts', f.name)
  const res = await c.env.DB.prepare('INSERT INTO layouts (slug, name, shape, measure, sizes, active, sort) VALUES (?,?,?,?,?,?,?)')
    .bind(slug, f.name, f.shape, f.measure, f.sizes, f.active, f.sort)
    .run()
  return c.json(mapLayout(await c.env.DB.prepare('SELECT * FROM layouts WHERE id = ?').bind(res.meta.last_row_id).first()), 201)
})

adminApi.patch('/layouts/:id', async (c) => {
  const existing = mapLayout(await c.env.DB.prepare('SELECT * FROM layouts WHERE id = ?').bind(c.req.param('id')).first())
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const f = layoutFields(await c.req.json().catch(() => ({})), existing)
  await c.env.DB.prepare('UPDATE layouts SET name=?, shape=?, measure=?, sizes=?, active=?, sort=? WHERE id=?')
    .bind(f.name, f.shape, f.measure, f.sizes, f.active, f.sort, existing.id)
    .run()
  return c.json(mapLayout(await c.env.DB.prepare('SELECT * FROM layouts WHERE id = ?').bind(existing.id).first()))
})

adminApi.delete('/layouts/:id', async (c) => {
  const id = c.req.param('id')
  await c.env.DB.batch([c.env.DB.prepare('UPDATE artworks SET layout_id = NULL WHERE layout_id = ?').bind(id), c.env.DB.prepare('DELETE FROM layouts WHERE id = ?').bind(id)])
  return c.json({ ok: true })
})

// ---------- Orders & enquiries ----------
const STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled']

adminApi.get('/requests', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM requests ORDER BY id DESC LIMIT 1000').all()
  return c.json(results.map(mapRequest))
})

adminApi.patch('/requests/:id', async (c) => {
  const existing = await c.env.DB.prepare('SELECT * FROM requests WHERE id = ?').bind(c.req.param('id')).first<{ id: number; status: string; admin_note: string }>()
  if (!existing) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json().catch(() => ({}))
  const status = STATUSES.includes(body.status) ? body.status : existing.status
  const note = body.admin_note !== undefined ? str(body.admin_note, 2000) : existing.admin_note
  await c.env.DB.prepare("UPDATE requests SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?").bind(status, note, existing.id).run()
  return c.json(mapRequest(await c.env.DB.prepare('SELECT * FROM requests WHERE id = ?').bind(existing.id).first()))
})

adminApi.delete('/requests/:id', async (c) => {
  const existing = await c.env.DB.prepare('SELECT * FROM requests WHERE id = ?').bind(c.req.param('id')).first<{ id: number; image: string }>()
  if (!existing) return c.json({ error: 'Not found' }, 404)
  await c.env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(existing.id).run()
  if (existing.image) c.executionCtx.waitUntil(deleteImage(c.env, existing.image))
  return c.json({ ok: true })
})

// ---------- Settings ----------
adminApi.get('/settings', async (c) => c.json(await getSettings(c.env.DB)))

adminApi.put('/settings', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const current = await getSettings(c.env.DB)
  for (const k of SETTING_KEYS) if (typeof body[k] === 'string') current[k] = str(body[k], 600)
  await c.env.DB.prepare("INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(JSON.stringify(current)).run()
  return c.json(current)
})

// ---------- Backup: all content as one JSON file ----------
adminApi.get('/backup', async (c) => {
  const db = c.env.DB
  const [collections, layouts, artworks, requests, settings] = await Promise.all([
    db.prepare('SELECT * FROM collections').all(),
    db.prepare('SELECT * FROM layouts').all(),
    db.prepare('SELECT * FROM artworks').all(),
    db.prepare('SELECT * FROM requests').all(),
    getSettings(db),
  ])
  const data = {
    exported_at: new Date().toISOString(),
    settings,
    collections: collections.results,
    layouts: layouts.results,
    artworks: artworks.results,
    requests: requests.results,
  }
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="sunview-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  })
})

// ---------- Visitors ----------
adminApi.route('/visitors', visitorsAdmin)
