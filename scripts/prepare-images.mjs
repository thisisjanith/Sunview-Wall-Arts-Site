/**
 * One-off image pipeline: turns the original Sunview posters (in the folder above /site)
 * into web-ready WebP files in /public/art and /public/brand.
 *
 *   npm run images            (source folder defaults to ../)
 *   npm run images -- <dir>
 *
 * For every product poster it writes:
 *   <code>-art.webp   the artwork itself, cut out of the room mock-up
 *   <code>-room.webp  the room scene (poster without the price/logo band)
 *   <code>-poster.webp the original poster (sizes + texture close-up)
 * plus a 640px "-sm" version of each for cards and thumbnails.
 */
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(process.argv[2] ?? '..')
const OUT = path.resolve('public')
fs.mkdirSync(path.join(OUT, 'art'), { recursive: true })
fs.mkdirSync(path.join(OUT, 'brand'), { recursive: true })

// Poster file prefix -> [product code, art box measured on a 0.45 scale contact sheet]
// Box = [x1, y1, x2, y2] in sheet pixels relative to the tile, or null when the
// artwork is shown in perspective / staggered and can't be cut out cleanly.
const POSTERS = [
  ['838250180', '051', [113, 43, 405, 276]],
  ['838765287', '053', [132, 48, 285, 361]],
  ['839594750', '049', [27, 49, 463, 339]],
  ['839594751', '052', [17, 51, 467, 270]],
  ['839632420', '050', [169, 32, 359, 314]],
  ['841888253', '048', [48, 43, 445, 253]],
  ['855508478', '057', [168, 31, 359, 317]],
  ['857934461', '054', [16, 51, 472, 273]],
  ['857997239', '055', [16, 51, 473, 273]],
  ['858213640', '059', [168, 31, 359, 316]],
  ['858284443', '056', [16, 51, 472, 276]],
  ['861423942', '058', [168, 31, 360, 318]],
  ['861744978', '060', [168, 30, 360, 317]],
  ['865816044', '065', [168, 30, 363, 316]],
  ['866186026', '062', [140, 96, 351, 307]],
  ['866523040', '066', [166, 30, 365, 314]],
  ['869529246', '063', null],
  ['885311994', '061', [168, 31, 360, 318]],
  ['886186656', '064', [158, 31, 243, 380]],
  ['898510667', '070', null],
  ['898658313', '071', null],
  ['899061683', '069', [29, 58, 452, 319]],
  ['899650143', '072', [167, 28, 358, 314]],
  ['899907130', '068', [23, 51, 463, 261]],
  ['899926087', '067', [167, 30, 366, 317]],
  ['906175028', '075', [174, 32, 360, 314]],
  ['906371096', '076', [16, 51, 473, 273]],
  ['906454859', '074', [141, 14, 345, 319]],
  ['906862670', '077', [167, 28, 358, 316]],
  ['907920691', '073', [165, 31, 360, 315]],
  ['909412934', '079', [168, 27, 360, 316]],
  ['911549298', '081', [29, 44, 464, 346]],
  // 912218852 is a duplicate of 077
  ['912542863', '080', null],
  ['913642284', '078', [168, 26, 359, 316]],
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

const files = fs.readdirSync(SRC)
const report = []
for (const [prefix, code, box] of POSTERS) {
  const file = files.find((f) => f.startsWith(prefix + '_'))
  if (!file) { console.warn('missing poster', prefix); continue }
  const src = sharp(path.join(SRC, file))
  const { width: w, height: h } = await src.metadata()

  await save(src.clone(), `art/${code}-poster`, 1080)
  await save(src.clone().extract(ROOM), `art/${code}-room`, 1080)

  if (box) {
    const { data } = await src.clone().greyscale().raw().toBuffer({ resolveWithObject: true })
    const [x1, y1, x2, y2] = refine(data, w, h, toFull(box))
    // Trim a hair inside the frame edge so no wall or shadow is left in the crop
    const inset = Math.round(Math.min(x2 - x1, y2 - y1) * 0.012) + 2
    const rect = { left: x1 + inset, top: y1 + inset, width: x2 - x1 - inset * 2, height: y2 - y1 - inset * 2 }
    await save(src.clone().extract(rect), `art/${code}-art`, 1400)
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
