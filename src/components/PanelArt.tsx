import { arrange } from '../lib/layouts'
import type { Layout, Size } from '../lib/types'

interface Props {
  image: string
  layout: Pick<Layout, 'shape' | 'measure'>
  size: Size
  className?: string
  shadow?: boolean
}

/**
 * Renders the artwork cut across the chosen panels, exactly as it would be printed.
 * Fills the width of its parent; height follows the real proportions.
 */
export default function PanelArt({ image, layout, size, className = '', shadow = true }: Props) {
  const { panels, W, H } = arrange(layout.shape, layout.measure, size.w, size.h)
  return (
    <div className={`relative w-full ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      {panels.map((p, i) => (
        <div
          key={i}
          className={`absolute overflow-hidden bg-cream ${shadow ? 'canvas-shadow' : ''}`}
          style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${(p.w / W) * 100}%`, height: `${(p.h / H) * 100}%` }}
        >
          <img
            src={image}
            alt=""
            draggable={false}
            className="absolute max-w-none object-cover"
            style={{ width: `${(W / p.w) * 100}%`, height: `${(H / p.h) * 100}%`, left: `${(-p.x / p.w) * 100}%`, top: `${(-p.y / p.h) * 100}%` }}
          />
          {/* canvas edge highlight */}
          <span className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18),inset_0_-12px_20px_-14px_rgb(0_0_0/0.35)]" />
        </div>
      ))}
    </div>
  )
}
