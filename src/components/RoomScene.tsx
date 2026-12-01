import { arrange } from '../lib/layouts'
import { cm } from '../lib/format'
import { useIsPhone } from '../hooks/useMediaQuery'
import type { Layout, Size } from '../lib/types'
import PanelArt from './PanelArt'

export const WALLS = [
  { name: 'Warm white', color: '#ece4d6' },
  { name: 'Greige', color: '#d6cbbb' },
  { name: 'Sage', color: '#b7bfa6' },
  { name: 'Terracotta', color: '#c99476' },
  { name: 'Charcoal', color: '#3d3a36' },
] as const

// A standard 84 in (213 cm) sofa gives the sense of scale.
// Desktop shows 170 × 106 in of wall; phones zoom in to 116 × 96 in so the art reads larger.
const FLOOR = 9
const SOFA_W = 84
const SOFA_H = 33

interface Props {
  image: string
  layout: Pick<Layout, 'shape' | 'measure'>
  size: Size
  wall?: string
  className?: string
}

/** The chosen artwork, layout and size shown to true scale above a sofa. */
export default function RoomScene({ image, layout, size, wall = WALLS[0].color, className = '' }: Props) {
  const phone = useIsPhone()
  const WALL_W = phone ? 116 : 170
  const WALL_H = phone ? 96 : 106
  const { W, H } = arrange(layout.shape, layout.measure, size.w, size.h)
  // Hang ~9 in above the sofa back, centre near eye level for small pieces, never past the ceiling
  const bottom = Math.min(Math.max(FLOOR + SOFA_H + 9, FLOOR + 57 - H / 2), WALL_H - H - 3)
  const dark = wall === '#3d3a36'

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl ${className}`} style={{ aspectRatio: `${WALL_W} / ${WALL_H}`, background: wall }}>
      {/* soft window light */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(90% 70% at 18% 8%, rgb(255 255 255 / 0.38), transparent 60%), linear-gradient(180deg, transparent 60%, rgb(0 0 0 / 0.08))' }} />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: `${(FLOOR / WALL_H) * 100}%`, background: 'linear-gradient(180deg, #a88866, #8a6c4f)' }}>
        <div className="h-[3px] w-full bg-white/50" />
      </div>

      {/* artwork */}
      <div
        className="absolute transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
        style={{ width: `${(W / WALL_W) * 100}%`, left: `${((WALL_W - W) / 2 / WALL_W) * 100}%`, bottom: `${(bottom / WALL_H) * 100}%` }}
      >
        <PanelArt image={image} layout={layout} size={size} />
      </div>

      {/* sofa */}
      <svg
        viewBox="0 0 84 33"
        className="absolute"
        style={{ width: `${(SOFA_W / WALL_W) * 100}%`, left: `${((WALL_W - SOFA_W) / 2 / WALL_W) * 100}%`, bottom: `${((FLOOR - 1.5) / WALL_H) * 100}%` }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sofa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={dark ? '#cfc5b6' : '#efe9df'} />
            <stop offset="1" stopColor={dark ? '#a99f90' : '#d3c9ba'} />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="76" height="16" rx="5" fill="url(#sofa)" />
        <rect x="0" y="12" width="10" height="17" rx="4.5" fill="url(#sofa)" />
        <rect x="74" y="12" width="10" height="17" rx="4.5" fill="url(#sofa)" />
        <rect x="8" y="17" width="68" height="11" rx="3" fill="url(#sofa)" />
        <rect x="11" y="9" width="12" height="10" rx="4" fill="#b48a49" opacity="0.85" />
        <rect x="61" y="9" width="12" height="10" rx="4" fill="#8a7d6b" opacity="0.8" />
        <rect x="8" y="28" width="2.2" height="5" fill="#5f5446" />
        <rect x="73.8" y="28" width="2.2" height="5" fill="#5f5446" />
      </svg>

      {/* side plant (desktop only; on phones the sofa fills the width) */}
      {!phone && (
        <svg viewBox="0 0 20 48" className="absolute" style={{ width: `${(20 / WALL_W) * 100}%`, right: '6%', bottom: `${((FLOOR - 1) / WALL_H) * 100}%` }} aria-hidden="true">
          <path d="M10 30C9 20 3 16 1 9c5 2 8 7 9 13 0-9 2-16 7-21-1 9-3 15-6 23 2-5 5-8 9-9-3 5-6 9-8 15Z" fill="#5c6b4a" />
          <path d="M5 30h10l-1.5 18h-7Z" fill="#cdb79a" />
        </svg>
      )}

      <div className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[0.62rem] tracking-wide backdrop-blur sm:left-3 sm:top-3 sm:px-3 sm:text-[0.68rem] ${dark ? 'bg-white/10 text-white/80' : 'bg-white/60 text-taupe'}`}>
        To scale · sofa {SOFA_W} in ({cm(SOFA_W)} cm)
      </div>
    </div>
  )
}
