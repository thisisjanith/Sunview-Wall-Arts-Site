/**
 * Cuts the "SUNVIEW — WALL ART COLLECTIONS" wordmark out of the collection poster
 * and saves it as transparent PNGs (black + white) in /public/brand.
 *
 *   node scripts/prepare-logo.mjs [sourceDir]
 */
import sharp from 'sharp'
import path from 'node:path'

const SRC = path.resolve(process.argv[2] ?? '..', 'modern decorative art collection.jpeg')
const OUT = path.resolve('public/brand')

const region = { left: 268, top: 0, width: 670, height: 150 }
const { data, info } = await sharp(SRC).extract(region).greyscale().raw().toBuffer({ resolveWithObject: true })

// Darkness becomes opacity: paper (~210+) is fully transparent, ink (~50-) fully opaque,
// with a smooth ramp in between so the letter edges stay anti-aliased.
const PAPER = 165
const INK = 60
const alpha = Buffer.alloc(info.width * info.height)
for (let i = 0; i < alpha.length; i++) {
  const a = ((PAPER - data[i]) / (PAPER - INK)) * 255
  alpha[i] = Math.max(0, Math.min(255, Math.round(a)))
}

// Tight bounding box around the ink, plus a little breathing room
let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0
for (let y = 0; y < info.height; y++)
  for (let x = 0; x < info.width; x++)
    if (alpha[y * info.width + x] > 90) {
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
const pad = 4
const box = { left: Math.max(0, x0 - pad), top: Math.max(0, y0 - pad), width: Math.min(info.width, x1 + pad) - Math.max(0, x0 - pad), height: Math.min(info.height, y1 + pad) - Math.max(0, y0 - pad) }

for (const [name, rgb] of [['logo-dark.png', [24, 20, 16]], ['logo-light.png', [255, 255, 255]]]) {
  const rgba = Buffer.alloc(info.width * info.height * 4)
  for (let i = 0; i < alpha.length; i++) {
    rgba[i * 4] = rgb[0]
    rgba[i * 4 + 1] = rgb[1]
    rgba[i * 4 + 2] = rgb[2]
    rgba[i * 4 + 3] = alpha[i]
  }
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract(box)
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT, name))
}
console.log(`Logo saved: ${box.width}x${box.height}px ->`, OUT)
