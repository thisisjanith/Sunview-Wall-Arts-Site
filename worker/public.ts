import { Hono } from 'hono'
import { getSettings, mapArtwork, mapCollection, mapLayout, newRef, rateLimit, sizeLabel, str, type App } from './lib'
import { saveImagePair } from './images'

export const publicApi = new Hono<App>()

const ARTWORK_SELECT = `
  SELECT a.*, c.slug AS collection_slug, c.name AS collection_name
  FROM artworks a LEFT JOIN collections c ON c.id = a.collection_id`

// Everything the public site needs on first load, in one request
publicApi.get('/site', async (c) => {
  const db = c.env.DB
  const [settings, counts, cols, lays] = await Promise.all([
    getSettings(db),
    db.prepare('SELECT collection_id, COUNT(*) AS n FROM artworks WHERE published = 1 GROUP BY collection_id').all<{ collection_id: number; n: number }>(),
    db.prepare('SELECT * FROM collections ORDER BY sort, id').all(),
    db.prepare('SELECT * FROM layouts WHERE active = 1 ORDER BY sort, id').all(),
  ])
  const byCol = Object.fromEntries(counts.results.map((r) => [r.collection_id, r.n]))
  c.header('Cache-Control', 'no-cache')
  return c.json({
    settings,
    collections: cols.results.map((r) => ({ ...mapCollection(r), count: byCol[r.id as number] ?? 0 })),
    layouts: lays.results.map(mapLayout),
  })
})

publicApi.get('/artworks', async (c) => {
  const { results } = await c.env.DB.prepare(`${ARTWORK_SELECT} WHERE a.published = 1 ORDER BY a.sort, a.id DESC`).all()
  c.header('Cache-Control', 'no-cache')
  return c.json(results.map(mapArtwork))
})

publicApi.get('/artworks/:slug', async (c) => {
  const art = mapArtwork(await c.env.DB.prepare(`${ARTWORK_SELECT} WHERE a.slug = ? AND a.published = 1`).bind(c.req.param('slug')).first())
  if (!art) return c.json({ error: 'Artwork not found' }, 404)
  return c.json({ artwork: art })
})

// ---------- Orders (from the cart; sent on to WhatsApp by the browser) ----------
const submitLimit = rateLimit(10 * 60 * 1000, 15)

publicApi.post('/orders', submitLimit, async (c) => {
  const b = await c.req.json().catch(() => ({}))
  const name = str(b.name, 120)
  const phone = str(b.phone, 40)
  if (!name || phone.replace(/\D/g, '').length < 9) return c.json({ error: 'Please enter your name and a valid phone number.' }, 400)
  if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 30) return c.json({ error: 'Your cart is empty.' }, 400)

  // Prices are always recalculated here from the database, never trusted from the browser
  const items = []
  let total = 0
  let onRequest = false
  for (const it of b.items) {
    const [artRow, layRow] = await Promise.all([
      c.env.DB.prepare('SELECT * FROM artworks WHERE id = ? AND published = 1').bind(Number(it.artworkId)).first(),
      c.env.DB.prepare('SELECT * FROM layouts WHERE id = ?').bind(Number(it.layoutId)).first(),
    ])
    const art = mapArtwork(artRow)
    const layout = mapLayout(layRow)
    const size = layout?.sizes?.[Number(it.sizeIndex)]
    // When the piece has a size list, only those layouts and sizes can be ordered
    const offered = !art?.options.length || art.options.some((o) => o.layout === layout?.id && o.sizes.some(([w, h]) => w === size?.w && h === size?.h))
    if (!art || !layout || !size || !offered) return c.json({ error: 'An item in your cart is no longer available. Please remove it and try again.' }, 400)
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
      size: sizeLabel({ shape: layout.shape, measure: layout.measure }, size),
      price: size.price ?? null,
      qty,
    })
  }

  const ref = newRef('SV')
  await c.env.DB.prepare(
    `INSERT INTO requests (ref, type, name, phone, email, city, address, message, items, total)
     VALUES (?, 'order', ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(ref, name, phone, str(b.email, 160), str(b.city, 80), str(b.address, 400), str(b.message, 2000), JSON.stringify(items), onRequest ? null : total)
    .run()
  return c.json({ ref, items, total: onRequest ? null : total }, 201)
})

// ---------- Custom artwork requests & contact messages ----------
publicApi.post('/requests', submitLimit, async (c) => {
  const form = await c.req.formData().catch(() => null)
  if (!form) return c.json({ error: 'Please fill in the form.' }, 400)
  const get = (k: string, max = 500) => str(form.get(k), max)
  const type = get('type') === 'custom' ? 'custom' : 'contact'
  const name = get('name', 120)
  const phone = get('phone', 40)
  const email = get('email', 160)
  const message = get('message', 3000)
  if (!name) return c.json({ error: 'Please enter your name.' }, 400)
  if (phone.replace(/\D/g, '').length < 9 && !email.includes('@')) return c.json({ error: 'Please give us a phone number or email so we can reply.' }, 400)
  if (type === 'contact' && !message) return c.json({ error: 'Please write a message.' }, 400)

  const details: Record<string, string> = {}
  try {
    const raw = JSON.parse(get('details', 4000) || '{}')
    for (const [k, v] of Object.entries(raw).slice(0, 12)) details[str(k, 40)] = str(String(v), 200)
  } catch {
    /* ignore bad details */
  }

  let image = ''
  if (form.get('image') instanceof File) {
    try {
      image = await saveImagePair(c.env, form.get('image'), form.get('thumb'), 'requests')
    } catch (e) {
      return c.json({ error: (e as Error).message }, 400)
    }
  }

  const ref = newRef(type === 'custom' ? 'SVC' : 'SVM')
  await c.env.DB.prepare(`INSERT INTO requests (ref, type, name, phone, email, city, message, details, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(ref, type, name, phone, email, get('city', 80), message, JSON.stringify(details), image)
    .run()
  return c.json({ ref }, 201)
})
