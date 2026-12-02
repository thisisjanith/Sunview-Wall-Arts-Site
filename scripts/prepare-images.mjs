/**
 * One-off image pipeline: turns the original Sunview posters (in the folder above /site)
 * into web-ready WebP files in /public/art and /public/brand.
 *
 *   npm run images            (source folder defaults to ../)
 *   npm run images -- <dir>
 *
 * Product posters are read from <dir>/images/<code>.png (e.g. images/052.png).
 * For every product poster it writes:
 *   <code>-art.webp   the artwork itself, cut out of the room mock-up
 *   <code>-room.webp  the room scene (poster without the price/logo band)
 *   <code>-poster.webp the original poster (sizes + texture close-up)
 * plus a 640px "-sm" version of each for cards and thumbnails.
 */
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { shareJpeg } from './make-share-images.mjs'

const SRC = path.resolve(process.argv[2] ?? '..')
const POSTER_DIR = path.join(SRC, 'images')
const OUT = path.resolve('public')
fs.mkdirSync(path.join(OUT, 'art'), { recursive: true })
fs.mkdirSync(path.join(OUT, 'brand'), { recursive: true })

// Product code -> art box measured on a 0.45 scale contact sheet (poster normalised to 1080 wide).
// Box = [x1, y1, x2, y2] in sheet pixels relative to the tile, or null when the artwork is
// shown in perspective / staggered / under the watermark and can't be cut out cleanly.
const POSTERS = [
  ['020', [49, 45, 445, 254]],
  ['021', [43, 43, 442, 253]],
  ['022', null],
  ['023', null],
  ['024', [23, 41, 460, 254]],
  ['025', [25, 52, 461, 261]],
  ['026', null],
  ['027', [19, 44, 469, 261]],
  ['028', [17, 47, 465, 263]],
  ['029', [14, 47, 471, 265]],
  ['030', [31, 51, 455, 259]],
  ['031', [39, 51, 443, 253]],
  ['032', null],
  ['033', [27, 52, 459, 267]],
  ['034', [23, 50, 461, 260]],
  ['035', null],
  ['036', [27, 51, 460, 260]],
  ['037', [25, 51, 463, 264]],
  ['038', null],
  ['039', [19, 51, 465, 269]],
  ['040', [30, 61, 452, 315]],
  ['041', [172, 33, 354, 315]],
  ['042', [145, 22, 343, 317]],
  ['043', [145, 23, 345, 321]],
  ['044', [141, 20, 348, 328]],
  ['045', [140, 18, 351, 331]],
  ['046', null],
  ['047', [49, 45, 441, 255]],
  ['048', [48, 43, 445, 253]],
  ['049', [27, 49, 463, 339]],
  ['050', [169, 32, 359, 314]],
  ['051', [113, 43, 405, 276]],
  ['052', [17, 51, 467, 270]],
  ['053', [132, 48, 285, 361]],
  ['054', [16, 51, 472, 273]],
  ['055', [16, 51, 473, 273]],
  ['056', [16, 51, 472, 276]],
  ['057', [168, 31, 359, 317]],
  ['058', [168, 31, 360, 318]],
  ['059', [168, 31, 359, 316]],
  ['060', [168, 30, 360, 317]],
  ['061', [168, 31, 360, 318]],
  ['062', [140, 96, 351, 307]],
  ['063', null],
  ['064', [158, 31, 243, 380]],
  ['065', [168, 30, 363, 316]],
  ['066', [166, 30, 365, 314]],
  ['067', [167, 30, 366, 317]],
  ['068', [23, 51, 463, 261]],
  ['069', [29, 58, 452, 319]],
  ['070', null],
  ['071', null],
  ['072', [167, 28, 358, 314]],
  ['073', [165, 31, 360, 315]],
  ['074', [141, 14, 345, 319]],
  ['075', [174, 32, 360, 314]],
  ['076', [16, 51, 473, 273]],
  ['077', [167, 28, 358, 316]],
  ['078', [168, 26, 359, 316]],
  ['079', [168, 27, 360, 316]],
  ['080', null],
  ['081', [29, 44, 464, 346]],
  ['082', null],
  ['083', null],
  ['084', null],
  ['085', [165, 27, 359, 315]],
  ['086', [45, 25, 459, 219]],
  ['087', [53, 25, 455, 219]],
]

const SCALE = 0.45
const Y0 = 90 // the contact sheet started 90px below the top of the poster
const ROOM = { left: 0, top: 104, width: 1080, height: 876 } // poster minus header + price band

const toFull = ([x1, y1, x2, y2]) => [x1 / SCALE, y1 / SCALE + Y0, x2 / SCALE, y2 / SCALE + Y0].map(Math.round)

/** Snap a rough edge to the strongest straight edge within ±r px (art borders are crisp). */
function refine(gray, w, h, box, r = 16) {
  const [x1, y1, x2, y2] = box
  const colScore = (x, ya, yb) => {
    let s = 0
    for (let y = ya; y < yb; y++) s += Math.abs(gray[y * w + x] - gray[y * w + x - 1])
    return s
  }
  const rowScore = (y, xa, xb) => {
    let s = 0
    for (let x = xa; x < xb; x++) s += Math.abs(gray[y * w + x] - gray[(y - 1) * w + x])
    return s
  }
  const best = (c, fn) => {
    let bv = -1, bi = c
    for (let i = Math.max(1, c - r); i <= c + r; i++) {
      const v = fn(i)
      if (v > bv) { bv = v; bi = i }
    }
    return bi
  }
  const midY = [Math.round(y1 + (y2 - y1) * 0.2), Math.round(y2 - (y2 - y1) * 0.2)]
  const midX = [Math.round(x1 + (x2 - x1) * 0.2), Math.round(x2 - (x2 - x1) * 0.2)]
  const clampX = (v) => Math.min(w - 1, Math.max(1, v))
  const clampY = (v) => Math.min(h - 1, Math.max(1, v))
  return [
    best(clampX(x1), (x) => colScore(clampX(x), ...midY)),
    best(clampY(y1), (y) => rowScore(clampY(y), ...midX)),
    best(clampX(x2), (x) => colScore(clampX(x), ...midY)),
    best(clampY(y2), (y) => rowScore(clampY(y), ...midX)),
  ]
}

async function save(img, name, width) {
  const base = path.join(OUT, name)
  await img.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${base}.webp`)
  await img.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${base}-sm.webp`)
}

const report = []
for (const [code, box] of POSTERS) {
  const file = path.join(POSTER_DIR, `${code}.png`)
  if (!fs.existsSync(file)) { console.warn('missing poster', code); continue }
  // Some posters were exported at 1.5x (1620 x 2025); bring them all to 1080 x 1350
  const src = sharp(await sharp(file).resize({ width: 1080 }).removeAlpha().png().toBuffer())
  const { width: w, height: h } = await src.metadata()

  await save(src.clone(), `art/${code}-poster`, 1080)
  await save(src.clone().extract(ROOM), `art/${code}-room`, 1080)
  await shareJpeg(path.join(OUT, `art/${code}-room.webp`), path.join(OUT, `art/${code}-room-og.jpg`))

  if (box) {
    const { data } = await src.clone().greyscale().raw().toBuffer({ resolveWithObject: true })
    const [x1, y1, x2, y2] = refine(data, w, h, toFull(box))
    // Trim a hair inside the frame edge so no wall or shadow is left in the crop
    const inset = Math.round(Math.min(x2 - x1, y2 - y1) * 0.012) + 2
    const rect = { left: x1 + inset, top: y1 + inset, width: x2 - x1 - inset * 2, height: y2 - y1 - inset * 2 }
    await save(src.clone().extract(rect), `art/${code}-art`, 1400)
    await shareJpeg(path.join(OUT, `art/${code}-art.webp`), path.join(OUT, `art/${code}-art-og.jpg`))
    report.push(`${code}: ${rect.width}x${rect.height}`)
  } else {
    report.push(`${code}: room only`)
  }
}

// Brand imagery
const cover = path.join(SRC, 'fb cover image sunview.jpg')
if (fs.existsSync(cover)) {
  const c = sharp(cover)
  // Middle of the Facebook cover (lion + model) without the baked-in logo and text
  await c.clone().extract({ left: 640, top: 0, width: 1650, height: 1249 }).resize({ width: 1650 }).webp({ quality: 84 }).toFile(path.join(OUT, 'brand/hero.webp'))
  await c.clone().extract({ left: 640, top: 0, width: 1650, height: 1249 }).resize({ width: 800 }).webp({ quality: 80 }).toFile(path.join(OUT, 'brand/hero-sm.webp'))
  await c.clone().resize({ width: 2000 }).webp({ quality: 84 }).toFile(path.join(OUT, 'brand/cover.webp'))
  // Open Graph share image (1200x630)
  await c.clone().resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 84 }).toFile(path.join(OUT, 'brand/og.jpg'))
}

const COLLECTIONS = {
  'floral art collection.png': 'floral',
  'abstract art collectiopn.png': 'abstract',
  'modern decorative art collection.jpeg': 'modern-decorative',
  'landscape art collection.png': 'nature-landscape',
  '3d textured and relifed art collection.png': '3d-textured-relief',
  'sipiritual and religious art collection.png': 'spiritual-religious',
  'cultural and traditional art collection.png': 'cultural-traditional',
}
for (const [file, slug] of Object.entries(COLLECTIONS)) {
  const p = path.join(SRC, file)
  if (!fs.existsSync(p)) continue
  await save(sharp(p), `art/collection-${slug}`, 900)
}

console.log(report.join('\n'))
console.log('Done ->', OUT)
