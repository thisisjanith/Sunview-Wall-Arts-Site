import type { ArtOption, Artwork, Layout, Size } from './types'

/** A layout an artwork can be ordered in, with the sizes offered for it (smallest first). */
export interface Offer {
  layout: Layout
  sizes: Size[]
}

const bySize = (a: Size, b: Size) => a.w * a.h - b.w * b.h
const same = (s: Size, [w, h]: [number, number]) => Math.abs(s.w - w) < 0.01 && Math.abs(s.h - h) < 0.01

/** Is this size of this layout one of the artwork's chosen sizes? */
export const isOffered = (options: ArtOption[], layoutId: number, size: Size) =>
  options.some((o) => o.layout === layoutId && o.sizes.some((p) => same(size, p)))

/**
 * The layouts and sizes an artwork is sold in, in layout order.
 * Artworks without a size list (older pieces) are offered in every layout and size.
 */
export function offersFor(art: Pick<Artwork, 'options'> | undefined, layouts: Layout[]): Offer[] {
  const options = art?.options ?? []
  const all = () => layouts.map((l) => ({ layout: l, sizes: [...l.sizes].sort(bySize) })).filter((o) => o.sizes.length)
  if (!options.length) return all()
  const out = layouts
    .map((l) => ({ layout: l, sizes: l.sizes.filter((s) => isOffered(options, l.id, s)).sort(bySize) }))
    .filter((o) => o.sizes.length)
  // Every chosen layout was deleted or hidden: fall back to everything rather than showing nothing
  return out.length ? out : all()
}

/** The offer shown first: the recommended layout if it is offered, else the first one. */
export const defaultOffer = (art: Pick<Artwork, 'layout_id'> | undefined, offers: Offer[]) => offers.find((o) => o.layout.id === art?.layout_id) ?? offers[0]

/** Lowest price across everything the artwork is offered in. */
export function artFromPrice(art: Pick<Artwork, 'options'> | undefined, layouts: Layout[]) {
  const prices = offersFor(art, layouts)
    .flatMap((o) => o.sizes.map((s) => s.price))
    .filter((p): p is number => p != null)
  return prices.length ? Math.min(...prices) : null
}

/** Index of the size selected first: the cheapest priced size (sizes are smallest first), else the smallest. */
export function startIndex(sizes: Size[]) {
  let best = 0
  sizes.forEach((s, i) => {
    const cur = sizes[best].price
    if (s.price != null && (cur == null || s.price < cur)) best = i
  })
  return best
}
