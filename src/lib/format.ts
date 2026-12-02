import type { Layout, Size } from './types'

export const money = (n: number | null | undefined) => (n == null ? 'Price on request' : `Rs ${n.toLocaleString('en-LK')}`)

/** 640px thumbnail for bundled and uploaded images (both are generated with a "-sm" twin). */
export const sm = (url: string | undefined) =>
  url && /^\/(art|uploads)\/.+\.(webp|jpg|png)$/.test(url) && !/-sm\.(webp|jpg|png)$/.test(url) ? url.replace(/\.(webp|jpg|png)$/, '-sm.$1') : url ?? ''

export const PANEL_COUNT = { single: 1, double: 2, triple: 3, grid4: 4, five: 5, stack3: 3, column4: 4, grid9: 9 } as const

export function sizeLabel(layout: Pick<Layout, 'shape' | 'measure'>, size: Size) {
  const base = `${size.w} × ${size.h} in`
  const n = PANEL_COUNT[layout.shape]
  return layout.measure === 'panel' && n > 1 ? `${n} × ${base}` : base
}

export function fromPrice(layout: Layout | undefined) {
  const prices = layout?.sizes.map((s) => s.price).filter((p): p is number => p != null) ?? []
  return prices.length ? Math.min(...prices) : null
}

export const cm = (inches: number) => Math.round(inches * 2.54)

/** wa.me link. Sri Lankan numbers like 077 123 4567 become 94771234567. */
export function whatsappLink(number: string, text?: string) {
  let digits = number.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `94${digits.slice(1)}`
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export const telLink = (number: string) => `tel:${number.replace(/[^\d+]/g, '')}`

export function timeAgo(iso: string) {
  const d = new Date(iso.replace(' ', 'T') + (iso.includes('Z') ? '' : 'Z'))
  const s = Math.round((Date.now() - d.getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
