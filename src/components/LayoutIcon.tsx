import { arrange } from '../lib/layouts'
import type { Layout } from '../lib/types'

/** Tiny diagram of a panel layout, like the ones on the Sunview price sheets. */
export default function LayoutIcon({ layout, className = 'h-8 w-12' }: { layout: Pick<Layout, 'shape' | 'measure' | 'sizes'>; className?: string }) {
  const size = layout.sizes[Math.floor((layout.sizes.length - 1) / 2)] ?? { w: 3, h: 2 }
  const { panels, W, H } = arrange(layout.shape, layout.measure, size.w, size.h, Math.max(size.w, size.h) * 0.06)
  const pad = Math.max(W, H) * 0.04
  return (
    <svg viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`} className={className} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {panels.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={Math.max(W, H) * 0.012} fill="currentColor" />
      ))}
    </svg>
  )
}
