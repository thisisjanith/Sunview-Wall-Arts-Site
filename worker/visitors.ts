import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { rateLimit, type App } from './lib'
import { getSessionSecret } from './auth'

/**
 * Visitor statistics without cookies or personal data.
 * The public site calls POST /api/track on every page view ("view") and every ~40 seconds
 * while a tab is visible ("ping"). A visitor is an anonymous daily id: a hash of
 * (secret + IP + browser + date), so the same person counts once per day and can't be traced.
 */

export const LIVE_WINDOW_MS = 2 * 60 * 1000
const KEEP_DAYS = 400
const BOTS = /bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|telegram|discord|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|node-fetch|axios|go-http|java\//i

/** Today's date in Sri Lanka (UTC+5:30), as YYYY-MM-DD. */
export const slDay = (ms = Date.now()) => new Date(ms + 330 * 60 * 1000).toISOString().slice(0, 10)

async function visitorId(secret: string, ip: string, ua: string, day: string) {
  const data = new TextEncoder().encode(`${secret}|${ip}|${ua}|${day}`)
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  return Array.from(hash.slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join('')
}

const device = (ua: string) => (/ipad|tablet|kindle|silk|playbook/i.test(ua) ? 'tablet' : /mobi|android|iphone|ipod/i.test(ua) ? 'mobile' : 'desktop')

/** The referring site's name ("facebook.com"), or '' for direct visits and links within the site. */
function sourceOf(ref: unknown, host: string) {
  if (typeof ref !== 'string' || !ref) return ''
  try {
    const h = new URL(ref).hostname.replace(/^www\./, '').replace(/^(m|l|lm)\.facebook\.com$/, 'facebook.com')
    if (!h || h === host.replace(/^www\./, '')) return ''
    if (/(^|\.)google\./.test(h)) return 'google'
    return h.slice(0, 80)
  } catch {
    return ''
  }
}

export const trackApi = new Hono<App>()

trackApi.post('/', rateLimit(10 * 60 * 1000, 300), async (c) => {
  const ua = c.req.header('user-agent') ?? ''
  // Skip bots, and the shop's own visits while signed in to the admin panel
  if (!ua || BOTS.test(ua) || getCookie(c, 'sv_admin')) return c.body(null, 204)
  const body = await c.req.json().catch(() => ({}))
  const path = typeof body.path === 'string' ? body.path.slice(0, 200) : ''
  if (!path.startsWith('/') || path.startsWith('/admin')) return c.body(null, 204)

  const db = c.env.DB
  const now = Date.now()
  const day = slDay(now)
  const ip = c.req.header('cf-connecting-ip') ?? 'local'
  const visitor = await visitorId(await getSessionSecret(c.env), ip, ua, day)

  const writes = [db.prepare('INSERT INTO live_visitors (visitor, path, seen) VALUES (?, ?, ?) ON CONFLICT (visitor) DO UPDATE SET path = excluded.path, seen = excluded.seen').bind(visitor, path, now)]
  if (body.type === 'view') {
    const country = String((c.req.raw as { cf?: { country?: string } }).cf?.country ?? '').slice(0, 2)
    writes.push(
      db.prepare('INSERT INTO page_views (visitor, day, path, source, country, device) VALUES (?, ?, ?, ?, ?, ?)').bind(visitor, day, path, sourceOf(body.ref, new URL(c.req.url).hostname), country, device(ua)),
    )
  }
  // Now and then, tidy up: forget who was online an hour ago and views older than ~13 months
  if (Math.random() < 0.02) {
    writes.push(db.prepare('DELETE FROM live_visitors WHERE seen < ?').bind(now - 60 * 60 * 1000))
    writes.push(db.prepare('DELETE FROM page_views WHERE day < ?').bind(slDay(now - KEEP_DAYS * 864e5)))
  }
  await db.batch(writes)
  return c.body(null, 204)
})

// ---------- Admin: mounted under /api/admin/visitors (after the sign-in check) ----------
export const visitorsAdmin = new Hono<App>()

/** Who is on the site right now. Cheap: polled every 15 seconds by the Visitors page. */
visitorsAdmin.get('/live', async (c) => {
  const since = Date.now() - LIVE_WINDOW_MS
  const { results } = await c.env.DB.prepare(
    `SELECT l.path, COUNT(*) AS n, a.title FROM live_visitors l
     LEFT JOIN artworks a ON l.path = '/artwork/' || a.slug
     WHERE l.seen >= ? GROUP BY l.path ORDER BY n DESC, l.path LIMIT 20`,
  )
    .bind(since)
    .all<{ path: string; n: number; title: string | null }>()
  return c.json({ now: results.reduce((s, r) => s + r.n, 0), pages: results })
})

/** Totals and breakdowns for the last N days (7, 30 or 90). */
visitorsAdmin.get('/', async (c) => {
  const days = [7, 30, 90].includes(Number(c.req.query('days'))) ? Number(c.req.query('days')) : 30
  const today = slDay()
  const from = slDay(Date.now() - (days - 1) * 864e5)
  const db = c.env.DB
  const top = (col: string, limit: number) =>
    db.prepare(`SELECT ${col} AS name, COUNT(DISTINCT visitor || day) AS visitors, COUNT(*) AS views FROM page_views WHERE day >= ? GROUP BY ${col} ORDER BY visitors DESC, views DESC LIMIT ${limit}`).bind(from)

  const [daily, pages, sources, countries, devices, week] = await Promise.all([
    db.prepare('SELECT day, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM page_views WHERE day >= ? GROUP BY day ORDER BY day').bind(from).all<{ day: string; visitors: number; views: number }>(),
    db
      .prepare(
        `SELECT p.path AS name, a.title, COUNT(DISTINCT p.visitor || p.day) AS visitors, COUNT(*) AS views FROM page_views p
         LEFT JOIN artworks a ON p.path = '/artwork/' || a.slug
         WHERE p.day >= ? GROUP BY p.path ORDER BY visitors DESC, views DESC LIMIT 15`,
      )
      .bind(from)
      .all(),
    top('source', 10).all(),
    top('country', 10).all(),
    top('device', 3).all(),
    db.prepare('SELECT COUNT(DISTINCT visitor || day) AS visitors FROM page_views WHERE day >= ?').bind(slDay(Date.now() - 6 * 864e5)).first<{ visitors: number }>(),
  ])

  // Every day in the range, including days with no visitors
  const byDay = new Map(daily.results.map((d) => [d.day, d]))
  const series = Array.from({ length: days }, (_, i) => {
    const day = slDay(Date.now() - (days - 1 - i) * 864e5)
    return { day, visitors: byDay.get(day)?.visitors ?? 0, views: byDay.get(day)?.views ?? 0 }
  })
  const t = byDay.get(today)
  return c.json({
    days,
    today: { visitors: t?.visitors ?? 0, views: t?.views ?? 0 },
    week: week?.visitors ?? 0,
    total: { visitors: series.reduce((s, d) => s + d.visitors, 0), views: series.reduce((s, d) => s + d.views, 0) },
    daily: series,
    pages: pages.results,
    sources: sources.results,
    countries: countries.results,
    devices: devices.results,
  })
})
