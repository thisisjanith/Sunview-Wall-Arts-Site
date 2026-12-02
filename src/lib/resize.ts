/**
 * Resizes photos in the browser before upload: a large version, a 640px thumbnail
 * and a JPEG copy for WhatsApp/Facebook link previews (they handle WebP poorly).
 * The large version and thumbnail use WebP where the browser can encode it, otherwise JPEG.
 */

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    // Fallback for browsers without createImageBitmap support for this file
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return img
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

async function render(source: ImageBitmap | HTMLImageElement, maxSide: number, quality: number, jpegOnly = false) {
  const w = source.width
  const h = source.height
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process this image.')
  ctx.imageSmoothingQuality = 'high'
  if (jpegOnly) {
    // JPEG has no transparency: put see-through areas on white rather than black
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  let blob = jpegOnly ? null : await toBlob(canvas, 'image/webp', quality)
  // Some browsers (older Safari) silently return PNG instead of WebP
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality)
  if (!blob) throw new Error('Your browser could not process this image.')
  return blob
}

/** Returns { image, thumb, share } ready to upload. Throws a readable error for unsupported files. */
export async function prepareImage(file: File, maxSide = 1800) {
  let source: ImageBitmap | HTMLImageElement
  try {
    source = await decode(file)
  } catch {
    throw new Error(`"${file.name}" could not be opened. Please use a JPG, PNG or WebP photo.`)
  }
  const image = await render(source, maxSide, 0.84)
  const thumb = await render(source, 640, 0.78)
  const share = await render(source, 1000, 0.8, true)
  if ('close' in source) source.close()
  return { image, thumb, share }
}
