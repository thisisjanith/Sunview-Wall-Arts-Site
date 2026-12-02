import type { Context } from 'hono'

export interface Env {
  DB: D1Database
  IMAGES: KVNamespace
  ASSETS: Fetcher
  /** Optional secrets (set with `wrangler secret put`) */
  ADMIN_EMAIL?: string
  ADMIN_PASSWORD?: string
  SESSION_SECRET?: string
  SITE_URL?: string
}

export type App = { Bindings: Env; Variables: { admin: AdminRow } }
export type Ctx = Context<App>

export interface AdminRow {
  id: number
  email: string
  password_hash: string
  token_version: number
  must_change: number
}

/** Trim and limit a user-supplied string. */
export const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export const randomHex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('')

export const newRef = (prefix: string) => `${prefix}-${randomHex(3).toUpperCase()}`

export function slugify(text: string) {
  return (
    String(text)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'item'
  )
}

/** Make a slug unique within a table (appends -2, -3, ...). */
export async function uniqueSlug(db: D1Database, table: 'artworks' | 'collections' | 'layouts', base: string, exceptId: number | null = null) {
  const root = slugify(base)
  let slug = root
  for (let n = 2; ; n++) {
    const row = await db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).bind(slug).first<{ id: number }>()
    if (!row || row.id === exceptId) return slug
    slug = `${root}-${n}`
  }
}

const parse = <T>(s: unknown, fallback: T): T => {
  try {
    return typeof s === 'string' ? (JSON.parse(s) as T) : fallback
  } catch {
    return fallback
  }
}

// Database rows are loosely typed; the mappers turn JSON columns back into arrays/objects.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
type Size = { w: number; h: number; price: number | null }
export const mapCollection = (r: Row | null) => (r ? ({ ...r, styles: parse<string[]>(r.styles, []) } as Row & { styles: string[] }) : null)
export const mapLayout = (r: Row | null) => (r ? ({ ...r, active: Boolean(r.active), sizes: parse<Size[]>(r.sizes, []) } as Row & { active: boolean; sizes: Size[] }) : null)
export type ArtOption = { layout: number; sizes: [number, number][] }
export const mapArtwork = (r: Row | null) =>
  r
    ? ({ ...r, images: parse<string[]>(r.images, []), options: parse<ArtOption[]>(r.options, []), featured: Boolean(r.featured), published: Boolean(r.published) } as Row & {
        images: string[]
        options: ArtOption[]
        featured: boolean
        published: boolean
      })
    : null
export const mapRequest = (r: Row | null) => (r ? ({ ...r, items: parse<unknown[]>(r.items, []), details: parse<Record<string, string>>(r.details, {}) } as Row) : null)

export const SETTING_KEYS = [
  'businessName', 'tagline', 'intro', 'phone', 'whatsapp', 'email', 'address', 'hours',
  'facebook', 'instagram', 'tiktok', 'announcement', 'deliveryNote', 'paymentNote',
] as const

export async function getSettings(db: D1Database): Promise<Record<string, string>> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'site'").first<{ value: string }>()
  const saved = parse<Record<string, string>>(row?.value, {})
  const out: Record<string, string> = {}
  for (const k of SETTING_KEYS) out[k] = saved[k] ?? ''
  if (!out.businessName) out.businessName = 'Sunview Wall Arts Gallery'
  return out
}

export function sizeLabel(layout: { shape: string; measure: string }, size: { w: number; h: number }) {
  const base = `${size.w} × ${size.h} in`
  if (layout.measure !== 'panel') return base
  const count = ({ double: 2, triple: 3, grid4: 4, five: 5, stack3: 3, column4: 4, grid9: 9 } as Record<string, number>)[layout.shape] ?? 1
  return count > 1 ? `${count} × ${base}` : base
}

/** Tiny per-instance rate limiter (good enough to slow down form spam and password guessing). */
export function rateLimit(windowMs: number, max: number) {
  const hits = new Map<string, { count: number; reset: number }>()
  return async (c: Ctx, next: () => Promise<void>) => {
    const key = c.req.header('cf-connecting-ip') ?? 'local'
    const now = Date.now()
    let entry = hits.get(key)
    if (!entry || entry.reset < now) {
      entry = { count: 0, reset: now + windowMs }
      hits.set(key, entry)
      if (hits.size > 5000) hits.clear()
    }
    entry.count += 1
    if (entry.count > max) return c.json({ error: 'Too many attempts. Please wait a few minutes and try again.' }, 429)
    await next()
  }
}
