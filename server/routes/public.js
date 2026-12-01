import express from 'express'
import crypto from 'node:crypto'
import { db, getSettings, mapArtwork, mapCollection, mapLayout } from '../db.js'
import { rateLimit } from '../auth.js'
import { saveImage, uploader } from '../images.js'

export const publicApi = express.Router()

export const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
export const newRef = (prefix) => `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}`

const ARTWORK_SELECT = `
  SELECT a.*, c.slug AS collection_slug, c.name AS collection_name
  FROM artworks a LEFT JOIN collections c ON c.id = a.collection_id`

export function sizeLabel(layout, size) {
  const base = `${size.w} × ${size.h} in`
  if (layout.measure !== 'panel') return base
  const count = { double: 2, triple: 3, grid4: 4, five: 5 }[layout.shape] ?? 1
  return count > 1 ? `${count} × ${base}` : base
}

// Everything the public site needs on first load, in one request
publicApi.get('/site', (_req, res) => {
  const counts = Object.fromEntries(
    db.prepare('SELECT collection_id, COUNT(*) AS n FROM artworks WHERE published = 1 GROUP BY collection_id').all().map((r) => [r.collection_id, r.n]),
  )
  const collections = db.prepare('SELECT * FROM collections ORDER BY sort, id').all().map((c) => ({ ...mapCollection(c), count: counts[c.id] ?? 0 }))
  const layouts = db.prepare('SELECT * FROM layouts WHERE active = 1 ORDER BY sort, id').all().map(mapLayout)
  res.set('Cache-Control', 'no-cache')
  res.json({ settings: getSettings(), collections, layouts })
})

publicApi.get('/artworks', (_req, res) => {
  const rows = db.prepare(`${ARTWORK_SELECT} WHERE a.published = 1 ORDER BY a.sort, a.id DESC`).all()
  res.set('Cache-Control', 'no-cache')
  res.json(rows.map(mapArtwork))
})

publicApi.get('/artworks/:slug', (req, res) => {
  const art = mapArtwork(db.prepare(`${ARTWORK_SELECT} WHERE a.slug = ? AND a.published = 1`).get(req.params.slug))
  if (!art) return res.status(404).json({ error: 'Artwork not found' })
  const related = db
    .prepare(`${ARTWORK_SELECT} WHERE a.published = 1 AND a.id != ? ORDER BY (a.collection_id IS ?) DESC, a.featured DESC, RANDOM() LIMIT 4`)
    .all(art.id, art.collection_id)
    .map(mapArtwork)
  res.json({ artwork: art, related })
})

// ---------- Orders (from the cart) ----------
const submitLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 15 })

publicApi.post('/orders', submitLimit, (req, res) => {
  const b = req.body ?? {}
  const name = str(b.name, 120)
  const phone = str(b.phone, 40)
  if (!name || phone.replace(/\D/g, '').length < 9) return res.status(400).json({ error: 'Please enter your name and a valid phone number.' })
  if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 30) return res.status(400).json({ error: 'Your cart is empty.' })

  // Prices are always recalculated here from the database, never trusted from the browser
  const getArt = db.prepare('SELECT * FROM artworks WHERE id = ? AND published = 1')
  const getLayout = db.prepare('SELECT * FROM layouts WHERE id = ?')
  const items = []
  let total = 0
  let onRequest = false
  for (const it of b.items) {
    const art = mapArtwork(getArt.get(Number(it.artworkId)))
    const layout = mapLayout(getLayout.get(Number(it.layoutId)))
    const size = layout?.sizes?.[Number(it.sizeIndex)]
    if (!art || !layout || !size) return res.status(400).json({ error: 'An item in your cart is no longer available. Please remove it and try again.' })
    const qty = Math.min(20, Math.max(1, Math.floor(Number(it.qty) || 1)))
    if (size.price == null) onRequest = true
    else total += size.price * qty
    items.push({
      artworkId: art.id,
      slug: art.slug,
      code: art.code,
      title: art.title,
      image: art.images[0] ?? '',
      layout: layout.name,
      size: sizeLabel(layout, size),
      price: size.price ?? null,
      qty,
    })
  }

  const ref = newRef('SV')
  db.prepare(
    `INSERT INTO requests (ref, type, name, phone, email, city, address, message, items, total, details)
     VALUES (?, 'order', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(ref, name, phone, str(b.email, 160), str(b.city, 80), str(b.address, 400), str(b.message, 2000), JSON.stringify(items), onRequest ? null : total, JSON.stringify({ payment: str(b.payment, 40) }))
  res.status(201).json({ ref, items, total: onRequest ? null : total })
})

// ---------- Custom artwork requests & contact messages ----------
publicApi.post('/requests', submitLimit, uploader(1, 12).single('image'), async (req, res) => {
  const b = req.body ?? {}
  const type = b.type === 'custom' ? 'custom' : 'contact'
  const name = str(b.name, 120)
  const phone = str(b.phone, 40)
  const email = str(b.email, 160)
  const message = str(b.message, 3000)
  if (!name) return res.status(400).json({ error: 'Please enter your name.' })
  if (phone.replace(/\D/g, '').length < 9 && !email.includes('@')) return res.status(400).json({ error: 'Please give us a phone number or email so we can reply.' })
  if (type === 'contact' && !message) return res.status(400).json({ error: 'Please write a message.' })

  let details = {}
  try {
    const raw = JSON.parse(b.details || '{}')
    for (const [k, v] of Object.entries(raw).slice(0, 12)) details[str(k, 40)] = str(String(v), 200)
  } catch {
    details = {}
  }

  let image = ''
  if (req.file) {
    try {
      image = await saveImage(req.file.buffer, { folder: 'requests', maxWidth: 2400 })
    } catch {
      return res.status(400).json({ error: 'That image could not be read. Please try a JPG or PNG.' })
    }
  }

  const ref = newRef(type === 'custom' ? 'SVC' : 'SVM')
  db.prepare(
    `INSERT INTO requests (ref, type, name, phone, email, city, message, details, image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(ref, type, name, phone, email, str(b.city, 80), message, JSON.stringify(details), image)
  res.status(201).json({ ref })
})
