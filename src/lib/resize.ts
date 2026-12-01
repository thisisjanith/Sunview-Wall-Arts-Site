/**
 * Resizes photos in the browser before upload: a large version plus a 640px thumbnail.
 * Uses WebP where the browser can encode it, otherwise JPEG.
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

async function render(source: ImageBitmap | HTMLImageElement, maxSide: number, quality: number) {
  const w = source.width
  const h = source.height
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process this image.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  let blob = await toBlob(canvas, 'image/webp', quality)
  // Some browsers (older Safari) silently return PNG instead of WebP
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality)
  if (!blob) throw new Error('Your browser could not process this image.')
  return blob
}

/** Returns { image, thumb } ready to upload. Throws a readable error for unsupported files. */
export async function prepareImage(file: File, maxSide = 1800) {
  let source: ImageBitmap | HTMLImageElement
  try {
    source = await decode(file)
  } catch {
    throw new Error(`"${file.name}" could not be opened. Please use a JPG, PNG or WebP photo.`)
  }
  const image = await render(source, maxSide, 0.84)
  const thumb = await render(source, 640, 0.78)
  if ('close' in source) source.close()
  return { image, thumb }
}
