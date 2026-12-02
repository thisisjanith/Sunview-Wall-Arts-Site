import { randomHex, type Env } from './lib'

/**
 * Uploaded images live in Workers KV under keys like "2026-12/ab12cd34ef56.webp"
 * and are served at /uploads/<key>. Each image has a "-sm" thumbnail twin and, for images
 * uploaded in the admin, a "-og.jpg" JPEG copy used for WhatsApp/Facebook link previews.
 * Images are resized in the browser before upload, so the Worker only checks and stores them.
 */

const TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024

/** Check the file really is the image type it claims to be (magic bytes). */
function sniff(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp'
  return null
}

async function readImage(file: unknown) {
  if (!(file instanceof File) || file.size === 0) return null
  if (file.size > MAX_IMAGE_BYTES) throw new Error('That image is too large.')
  const buf = new Uint8Array(await file.arrayBuffer())
  const type = sniff(buf)
  if (!type) throw new Error('Please upload a JPG, PNG or WebP image.')
  return { buf, type }
}

/** Store a main image + thumbnail pair (+ optional link-preview JPEG). Returns the public URL of the main image. */
export async function saveImagePair(env: Env, main: unknown, thumb: unknown, folder = '', share?: unknown) {
  const a = await readImage(main)
  if (!a) throw new Error('No image received.')
  const b = (await readImage(thumb)) ?? a
  const s = await readImage(share)
  const month = new Date().toISOString().slice(0, 7)
  const id = randomHex(8)
  const base = [folder, month, id].filter(Boolean).join('/')
  const ext = TYPES[a.type]
  await env.IMAGES.put(`${base}.${ext}`, a.buf, { metadata: { type: a.type } })
  await env.IMAGES.put(`${base}-sm.${ext}`, b.buf, { metadata: { type: b.type } })
  if (s?.type === 'image/jpeg') await env.IMAGES.put(`${base}-og.jpg`, s.buf, { metadata: { type: s.type } })
  return `/uploads/${base}.${ext}`
}

/** Delete an uploaded image and its thumbnail. Bundled /art images are left alone. */
export async function deleteImage(env: Env, url: string) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return
  const key = url.slice('/uploads/'.length)
  await Promise.all([
    env.IMAGES.delete(key),
    env.IMAGES.delete(key.replace(/\.(webp|jpg|png)$/, '-sm.$1')),
    env.IMAGES.delete(key.replace(/\.(webp|jpg|png)$/, '-og.jpg')),
  ])
}

/** Serve /uploads/<key> from KV, cached at Cloudflare's edge (keys never change, so cache for a year). */
export async function serveUpload(env: Env, request: Request, key: string, ctx: { waitUntil(p: Promise<unknown>): void }) {
  const cache = caches.default
  const hit = await cache.match(request)
  if (hit) return hit
  let { value, metadata } = await env.IMAGES.getWithMetadata<{ type?: string }>(key, 'arrayBuffer')
  // Images uploaded before link-preview copies existed: serve the original instead
  if (!value && key.endsWith('-og.jpg')) {
    for (const ext of ['jpg', 'webp', 'png']) {
      ;({ value, metadata } = await env.IMAGES.getWithMetadata<{ type?: string }>(key.replace(/-og\.jpg$/, `.${ext}`), 'arrayBuffer'))
      if (value) break
    }
  }
  if (!value) return new Response('Not found', { status: 404 })
  const res = new Response(value, {
    headers: {
      'Content-Type': metadata?.type ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
  ctx.waitUntil(cache.put(request, res.clone()))
  return res
}

/** The JPEG copy of an image used for WhatsApp/Facebook link previews (they handle WebP poorly). */
export function shareImageUrl(url: string) {
  if (/^\/art\/[^/]+-(art|room)\.webp$/.test(url) || url.startsWith('/uploads/')) return url.replace(/\.(webp|jpg|png)$/, '-og.jpg')
  return url
}
