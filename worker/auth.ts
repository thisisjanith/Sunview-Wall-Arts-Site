import { randomHex, type AdminRow, type Env } from './lib'

const enc = new TextEncoder()
const ITERATIONS = 100_000 // the maximum PBKDF2 iteration count Cloudflare Workers allows

const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex: string) => new Uint8Array(hex.match(/../g)?.map((h) => parseInt(h, 16)) ?? [])

async function pbkdf2(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
}

/** Timing-safe comparison of two equal-length byte arrays. */
function safeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2$${ITERATIONS}$${toHex(salt.buffer)}$${toHex(await pbkdf2(password, salt, ITERATIONS))}`
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, iter, saltHex, hashHex] = stored.split('$')
  if (scheme !== 'pbkdf2' || !iter || !saltHex || !hashHex) return false
  const actual = new Uint8Array(await pbkdf2(password, fromHex(saltHex), Number(iter)))
  return safeEqual(actual, fromHex(hashHex))
}

// ---------- Signed session tokens (HMAC-SHA256) ----------
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)))
}

export interface SessionPayload {
  uid: number
  v: number
  exp: number
}

export async function signToken(secret: string, payload: SessionPayload) {
  const body = b64url(enc.encode(JSON.stringify(payload)))
  return `${body}.${b64url(await hmac(secret, body))}`
}

export async function verifyToken(secret: string, token: string | undefined): Promise<SessionPayload | null> {
  if (!token || !token.includes('.')) return null
  const [body, sig] = token.split('.')
  try {
    if (!safeEqual(fromB64url(sig), await hmac(secret, body))) return null
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as SessionPayload
    return payload.exp > Date.now() ? payload : null
  } catch {
    return null
  }
}

/** Secret used to sign admin sessions: the SESSION_SECRET secret, or one generated and stored on first use. */
export async function getSessionSecret(env: Env) {
  if (env.SESSION_SECRET) return env.SESSION_SECRET
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'session_secret'").first<{ value: string }>()
  if (row) return row.value
  const secret = randomHex(32)
  await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('session_secret', ?)").bind(secret).run()
  const saved = await env.DB.prepare("SELECT value FROM settings WHERE key = 'session_secret'").first<{ value: string }>()
  return saved?.value ?? secret
}

export const DEFAULT_ADMIN_EMAIL = 'admin@sunview.lk'
export const DEFAULT_ADMIN_PASSWORD = 'sunview-admin'

/**
 * Creates the first admin account if there is none yet.
 * Uses the ADMIN_EMAIL / ADMIN_PASSWORD secrets when set, otherwise the default login
 * (which the panel then asks you to change).
 */
export async function ensureAdmin(env: Env) {
  const existing = await env.DB.prepare('SELECT COUNT(*) AS n FROM admins').first<{ n: number }>()
  if (existing && existing.n > 0) return
  const email = (env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase()
  const fromSecret = Boolean(env.ADMIN_PASSWORD)
  await env.DB.prepare('INSERT OR IGNORE INTO admins (email, password_hash, must_change) VALUES (?, ?, ?)')
    .bind(email, await hashPassword(env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD), fromSecret ? 0 : 1)
    .run()
}

export async function findAdmin(env: Env, id: number) {
  return env.DB.prepare('SELECT * FROM admins WHERE id = ?').bind(id).first<AdminRow>()
}
