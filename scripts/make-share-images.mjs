/**
 * WhatsApp/Facebook link previews: a JPEG copy of each artwork and room image
 * (public/art/<code>-art-og.jpg, <code>-room-og.jpg). Link previews are unreliable
 * with WebP and with large files, so these are JPEG, at most 1000px and well under 300 KB.
 *
 *   node scripts/make-share-images.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const DIR = path.resolve(import.meta.dirname, '../public/art')

export async function shareJpeg(input, out) {
  let quality = 80
  for (;;) {
    const buf = await sharp(input)
      .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer()
    if (buf.length < 250_000 || quality <= 50) return fs.writeFileSync(out, buf), buf.length
    quality -= 10
  }
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const files = fs.readdirSync(DIR).filter((f) => /-(art|room)\.webp$/.test(f))
  let max = 0
  for (const f of files) max = Math.max(max, await shareJpeg(path.join(DIR, f), path.join(DIR, f.replace(/\.webp$/, '-og.jpg'))))
  console.log(`${files.length} share images, largest ${Math.round(max / 1024)} KB`)
}
