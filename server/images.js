import sharp from 'sharp'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { UPLOAD_DIR } from './config.js'

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const ACCEPTED = /^image\/(jpeg|png|webp|avif|gif|heic|heif|tiff)$/

/** Multer that keeps uploads in memory; sharp re-encodes them, which also strips anything unsafe. */
export const uploader = (maxFiles, maxMb) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: maxFiles },
    fileFilter: (_req, file, cb) => cb(null, ACCEPTED.test(file.mimetype)),
  })

/**
 * Save an uploaded image as WebP (max 1800px) plus a 640px "-sm" thumbnail.
 * Returns its public URL, e.g. /uploads/2026-12/ab12cd34.webp
 */
export async function saveImage(buffer, { folder = '', maxWidth = 1800 } = {}) {
  const month = new Date().toISOString().slice(0, 7)
  const dir = path.join(UPLOAD_DIR, folder, month)
  fs.mkdirSync(dir, { recursive: true })
  const name = crypto.randomBytes(8).toString('hex')
  const base = sharp(buffer, { failOn: 'error' }).rotate() // respect phone camera orientation
  await base.clone().resize({ width: maxWidth, height: maxWidth, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(dir, `${name}.webp`))
  await base.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(dir, `${name}-sm.webp`))
  return ['/uploads', folder, month, `${name}.webp`].filter(Boolean).join('/')
}

/** Delete an uploaded image (and its thumbnail). Ignores bundled /art images. */
export function deleteImage(url) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/')) return
  const rel = url.slice('/uploads/'.length)
  const file = path.resolve(UPLOAD_DIR, rel)
  if (!file.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) return // path traversal guard
  for (const f of [file, file.replace(/\.webp$/, '-sm.webp')]) {
    fs.rm(f, { force: true }, () => {})
  }
}
