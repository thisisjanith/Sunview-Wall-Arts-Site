import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { DATA_DIR } from './config.js'
import * as seed from './seed.js'
import { hashPassword } from './auth.js'

fs.mkdirSync(DATA_DIR, { recursive: true })
export const db = new Database(path.join(DATA_DIR, 'sunview.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
CREATE TABLE IF NOT EXISTS collections (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  styles TEXT NOT NULL DEFAULT '[]',
  cover TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS layouts (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  shape TEXT NOT NULL DEFAULT 'single',
  measure TEXT NOT NULL DEFAULT 'overall',
  sizes TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS artworks (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  collection_id INTEGER REFERENCES collections(id) ON DELETE SET NULL,
  description TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  layout_id INTEGER REFERENCES layouts(id) ON DELETE SET NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  badge TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS artworks_collection ON artworks(collection_id);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '{}',
  items TEXT NOT NULL DEFAULT '[]',
  total INTEGER,
  image TEXT NOT NULL DEFAULT '',
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  token_version INTEGER NOT NULL DEFAULT 1,
  must_change INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`)

export function slugify(text) {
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
export function uniqueSlug(table, base, exceptId = null) {
  let slug = slugify(base)
  let n = 1
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ?`)
  for (;;) {
    const row = q.get(slug)
    if (!row || row.id === exceptId) return slug
    n += 1
    slug = `${slugify(base)}-${n}`
  }
}

function seedContent() {
  const hasContent = db.prepare('SELECT COUNT(*) AS n FROM collections').get().n > 0
  if (hasContent) return
  const insCol = db.prepare('INSERT INTO collections (slug, name, tagline, description, styles, cover, sort) VALUES (?,?,?,?,?,?,?)')
  const insLay = db.prepare('INSERT INTO layouts (slug, name, shape, measure, sizes, sort) VALUES (?,?,?,?,?,?)')
  const insArt = db.prepare(
    'INSERT INTO artworks (slug, code, title, collection_id, description, images, layout_id, featured, badge, sort) VALUES (?,?,?,?,?,?,?,?,?,?)',
  )
  db.transaction(() => {
    const colIds = {}
    seed.collections.forEach((c, i) => {
      colIds[c.slug] = insCol.run(c.slug, c.name, c.tagline, c.description, JSON.stringify(c.styles), c.cover, i).lastInsertRowid
    })
    const layIds = {}
    seed.layouts.forEach((l, i) => {
      const sizes = l.sizes.map(([w, h, price]) => ({ w, h, price }))
      layIds[l.slug] = insLay.run(l.slug, l.name, l.shape, l.measure, JSON.stringify(sizes), i).lastInsertRowid
    })
    for (const a of seed.artworks) {
      insArt.run(uniqueSlug('artworks', a.title), a.code, a.title, colIds[a.collection], a.description, JSON.stringify(a.images), layIds[a.layout], a.featured, a.badge, a.sort)
    }
  })()
  console.log(`[db] Seeded ${seed.collections.length} collections, ${seed.layouts.length} layouts, ${seed.artworks.length} artworks`)
}

function seedSettings() {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'site'").get()
  // Merge so new settings keys added in future versions get their defaults
  const merged = { ...seed.settings, ...(row ? JSON.parse(row.value) : {}) }
  db.prepare("INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(merged))
}

export const DEFAULT_ADMIN_PASSWORD = 'sunview-admin'

function seedAdmin() {
  const count = db.prepare('SELECT COUNT(*) AS n FROM admins').get().n
  if (count > 0) return
  const email = (process.env.ADMIN_EMAIL || 'admin@sunview.lk').trim().toLowerCase()
  const fromEnv = Boolean(process.env.ADMIN_PASSWORD)
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD
  db.prepare('INSERT INTO admins (email, password_hash, must_change) VALUES (?,?,?)').run(email, hashPassword(password), fromEnv ? 0 : 1)
  console.log(`[db] Admin account created: ${email}${fromEnv ? '' : ` / ${DEFAULT_ADMIN_PASSWORD}  (change it after signing in)`}`)
}

/** Random secret for signing admin sessions, persisted so logins survive restarts. */
export function getSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  const row = db.prepare("SELECT value FROM settings WHERE key = 'session_secret'").get()
  if (row) return row.value
  const secret = crypto.randomBytes(32).toString('hex')
  db.prepare("INSERT INTO settings (key, value) VALUES ('session_secret', ?)").run(secret)
  return secret
}

seedContent()
seedSettings()
seedAdmin()

// ---------- Row mappers ----------
const parse = (s, fallback) => {
  try {
    return JSON.parse(s)
  } catch {
    return fallback
  }
}

export const mapCollection = (r) => r && { ...r, styles: parse(r.styles, []) }
export const mapLayout = (r) => r && { ...r, active: Boolean(r.active), sizes: parse(r.sizes, []) }
export const mapArtwork = (r) =>
  r && { ...r, images: parse(r.images, []), featured: Boolean(r.featured), published: Boolean(r.published) }
export const mapRequest = (r) => r && { ...r, items: parse(r.items, []), details: parse(r.details, {}) }

export function getSettings() {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'site'").get()
  return row ? JSON.parse(row.value) : { ...seed.settings }
}
