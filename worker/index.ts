import { Hono } from 'hono'
import { getSettings, mapArtwork, mapCollection, type App, type Ctx } from './lib'
import { publicApi } from './public'
import { adminApi } from './admin'
import { serveUpload, shareImageUrl } from './images'
import { trackApi } from './visitors'

const app = new Hono<App>()

app.use(async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.header('X-Frame-Options', 'SAMEORIGIN')
})

app.route('/api/track', trackApi)
app.route('/api/admin', adminApi)
app.route('/api', publicApi)
app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))
app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'Something went wrong on our side. Please try again.' }, 500)
})

// Uploaded images (stored in Workers KV)
app.get('/uploads/*', (c) => serveUpload(c.env, c.req.raw, decodeURIComponent(new URL(c.req.url).pathname.slice('/uploads/'.length)), c.executionCtx))

// ---------- SEO ----------
const origin = (c: Ctx) => (c.env.SITE_URL || new URL(c.req.url).origin).replace(/\/+$/, '')

app.get('/robots.txt', (c) => c.text(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${origin(c)}/sitemap.xml\n`))

app.get('/sitemap.xml', async (c) => {
  const base = origin(c)
  const pages = ['/', '/gallery', '/collections', '/sizes', '/custom', '/about', '/contact']
  const [cols, arts] = await Promise.all([
    c.env.DB.prepare('SELECT slug FROM collections').all<{ slug: string }>(),
    c.env.DB.prepare('SELECT slug FROM artworks WHERE published = 1').all<{ slug: string }>(),
  ])
  for (const r of cols.results) pages.push(`/collections/${r.slug}`)
  for (const r of arts.results) pages.push(`/artwork/${r.slug}`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>`
  return c.body(xml, 200, { 'Content-Type': 'application/xml' })
})

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const PAGE_TITLES: Record<string, [string, string]> = {
  '/gallery': ['Gallery', 'Browse every Sunview artwork: floral, spiritual, cultural, abstract, 3D textured and more. Choose your layout and size.'],
  '/collections': ['Collections', 'Seven collections of wall art, from Kandyan heritage to gilded 3D florals.'],
  '/sizes': ['Sizes & Prices', 'Single, two, three, four and five panel layouts with clear prices in Sri Lankan rupees.'],
  '/custom': ['Custom Wall Art', 'Turn your photo or idea into custom wall art, designed, printed, framed and delivered by Sunview.'],
  '/about': ['About Us', 'Sunview Wall Arts Gallery designs, prints, frames and delivers beautiful wall art across Sri Lanka.'],
  '/contact': ['Contact', 'Talk to Sunview Wall Arts Gallery on WhatsApp, phone or email.'],
  '/checkout': ['Order via WhatsApp', 'Send your Sunview wall art order on WhatsApp.'],
}

/** Title, description and share-image tags for each page (used by Google, Facebook and WhatsApp previews). */
async function headFor(c: Ctx) {
  const path = new URL(c.req.url).pathname.replace(/\/+$/, '') || '/'
  const s = await getSettings(c.env.DB)
  const brand = s.businessName || 'Sunview Wall Arts Gallery'
  const base = origin(c)
  const abs = (u: string) => (u.startsWith('http') ? u : base + u)
  let title = `${brand} | ${s.tagline || 'Art that transforms spaces.'}`
  let description = s.intro || ''
  let image = `${base}/brand/og.jpg`
  let type = 'website'
  let jsonLd: Record<string, unknown> = { '@context': 'https://schema.org', '@type': 'Store', name: brand, description, url: base, image, telephone: s.phone || undefined, email: s.email || undefined }

  const art = path.match(/^\/artwork\/([^/]+)$/)
  const col = path.match(/^\/collections\/([^/]+)$/)
  if (art) {
    const a = mapArtwork(await c.env.DB.prepare('SELECT * FROM artworks WHERE slug = ? AND published = 1').bind(decodeURIComponent(art[1])).first())
    if (a) {
      title = `${a.title} | ${brand}`
      description = (a.description as string) || description
      if (a.images[0]) image = abs(shareImageUrl(a.images[0]))
      type = 'product'
      jsonLd = { '@context': 'https://schema.org', '@type': 'Product', name: a.title, sku: a.code || undefined, description, image, brand: { '@type': 'Brand', name: brand } }
    }
  } else if (col) {
    const k = mapCollection(await c.env.DB.prepare('SELECT * FROM collections WHERE slug = ?').bind(decodeURIComponent(col[1])).first())
    if (k) {
      title = `${k.name} | ${brand}`
      description = (k.description as string) || description
      if (k.cover) image = abs(shareImageUrl(k.cover as string))
    }
  } else if (PAGE_TITLES[path]) {
    title = `${PAGE_TITLES[path][0]} | ${brand}`
    description = PAGE_TITLES[path][1]
  }

  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(base + path)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${esc(brand)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:url" content="${esc(base + path)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    path.startsWith('/admin') ? '<meta name="robots" content="noindex" />' : '',
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

// ---------- Pages: the React app with per-page tags ----------
app.get('*', async (c) => {
  const url = new URL(c.req.url)
  // Files and scripts (paths with an extension) come straight from the static assets. Everything else is a page.
  // Don't rely on the Accept header: link-preview fetchers (WhatsApp, Facebook) send "*/*" or nothing at all.
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return c.env.ASSETS.fetch(c.req.raw)
  const page = await c.env.ASSETS.fetch(new Request(new URL('/', url), c.req.raw))
  const html = await page.text()
  let head = ''
  try {
    head = await headFor(c)
  } catch (e) {
    console.error('head tags failed', e)
    head = '<title>Sunview Wall Arts Gallery</title>'
  }
  return c.html(html.replace('<!--app-head-->', head), 200, { 'Cache-Control': 'no-cache' })
})

export default app
