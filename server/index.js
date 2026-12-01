import express from 'express'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { IS_PROD, PORT, ROOT, SITE_URL, UPLOAD_DIR } from './config.js'
import { db, getSettings, mapArtwork, mapCollection } from './db.js'
import { publicApi } from './routes/public.js'
import { adminApi } from './routes/admin.js'

const app = express()
const server = http.createServer(app)
app.set('trust proxy', 1)
app.disable('x-powered-by')

app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.set('X-Frame-Options', 'SAMEORIGIN')
  next()
})

app.use('/api', express.json({ limit: '1mb' }))
app.use('/api', publicApi)
app.use('/api/admin', adminApi)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

// Upload errors (too big, wrong type) and anything unexpected in the API
app.use('/api', (err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'That image is too large.' })
  if (err?.name === 'MulterError') return res.status(400).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
})

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true, fallthrough: false }))

// ---------- SEO: sitemap, robots and per-page share tags ----------
const origin = (req) => SITE_URL || `${req.protocol}://${req.get('host')}`

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${origin(req)}/sitemap.xml\n`)
})

app.get('/sitemap.xml', (req, res) => {
  const base = origin(req)
  const pages = ['/', '/gallery', '/collections', '/sizes', '/custom', '/about', '/contact']
  for (const c of db.prepare('SELECT slug FROM collections').all()) pages.push(`/collections/${c.slug}`)
  for (const a of db.prepare('SELECT slug FROM artworks WHERE published = 1').all()) pages.push(`/art/${a.slug}`)
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>`)
})

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const PAGE_TITLES = {
  '/gallery': ['Gallery', 'Browse every Sunview artwork: floral, spiritual, cultural, abstract, 3D textured and more. Choose your layout and size.'],
  '/collections': ['Collections', 'Seven collections of wall art, from Kandyan heritage to gilded 3D florals.'],
  '/sizes': ['Sizes & Prices', 'Single, two, three, four and five panel layouts with clear prices in Sri Lankan rupees.'],
  '/custom': ['Custom Wall Art', 'Turn your photo or idea into custom wall art, designed, printed, framed and delivered by Sunview.'],
  '/about': ['About Us', 'Sunview Wall Arts Gallery designs, prints, frames and delivers beautiful wall art across Sri Lanka.'],
  '/contact': ['Contact', 'Talk to Sunview Wall Arts Gallery on WhatsApp, phone or email.'],
}

function headFor(req) {
  const s = getSettings()
  const brand = s.businessName || 'Sunview Wall Arts Gallery'
  const base = origin(req)
  const url = base + req.path
  let title = `${brand} | ${s.tagline || 'Art that transforms spaces.'}`
  let description = s.intro || ''
  let image = `${base}/brand/og.jpg`
  let jsonLd = { '@context': 'https://schema.org', '@type': 'Store', name: brand, description, url: base, image, telephone: s.phone || undefined }

  const art = req.path.match(/^\/art\/([^/]+)\/?$/)
  const col = req.path.match(/^\/collections\/([^/]+)\/?$/)
  if (art) {
    const a = mapArtwork(db.prepare('SELECT * FROM artworks WHERE slug = ? AND published = 1').get(decodeURIComponent(art[1])))
    if (a) {
      title = `${a.title} | ${brand}`
      description = a.description || description
      if (a.images[0]) image = a.images[0].startsWith('http') ? a.images[0] : base + a.images[0]
      jsonLd = { '@context': 'https://schema.org', '@type': 'Product', name: a.title, sku: a.code || undefined, description, image, brand: { '@type': 'Brand', name: brand } }
    }
  } else if (col) {
    const c = mapCollection(db.prepare('SELECT * FROM collections WHERE slug = ?').get(decodeURIComponent(col[1])))
    if (c) {
      title = `${c.name} | ${brand}`
      description = c.description || description
      if (c.cover) image = c.cover.startsWith('http') ? c.cover : base + c.cover
    }
  } else if (PAGE_TITLES[req.path]) {
    title = `${PAGE_TITLES[req.path][0]} | ${brand}`
    description = PAGE_TITLES[req.path][1]
  }

  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${art ? 'product' : 'website'}" />`,
    `<meta property="og:site_name" content="${esc(brand)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    req.path.startsWith('/admin') ? '<meta name="robots" content="noindex" />' : '',
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

const injectHead = (html, req) => html.replace('<!--app-head-->', headFor(req))

// ---------- Front-end ----------
if (IS_PROD) {
  const dist = path.join(ROOT, 'dist')
  if (!fs.existsSync(path.join(dist, 'index.html'))) {
    console.error('\n  The site has not been built yet. Run "npm run build" first.\n')
    process.exit(1)
  }
  app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }))
  app.use(express.static(dist, { index: false, maxAge: '7d' }))
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  app.get('/{*path}', (req, res) => {
    res.set('Cache-Control', 'no-cache').type('html').send(injectHead(template, req))
  })
} else {
  const { createServer } = await import('vite')
  const vite = await createServer({
    root: ROOT,
    server: { middlewareMode: true, hmr: { server } },
    appType: 'custom',
  })
  app.use(vite.middlewares)
  app.get('/{*path}', async (req, res, next) => {
    try {
      const raw = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
      const html = await vite.transformIndexHtml(req.originalUrl, raw)
      res.type('html').send(injectHead(html, req))
    } catch (e) {
      vite.ssrFixStacktrace(e)
      next(e)
    }
  })
}

server.listen(PORT, () => {
  console.log(`\n  Sunview Wall Arts Gallery ${IS_PROD ? '(production)' : '(development)'}`)
  console.log(`  Website:     http://localhost:${PORT}`)
  console.log(`  Admin panel: http://localhost:${PORT}/admin\n`)
})
