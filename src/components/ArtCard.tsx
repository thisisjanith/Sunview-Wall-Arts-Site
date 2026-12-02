import { Link } from 'react-router'
import { money, sm } from '../lib/format'
import { artFromPrice, defaultOffer, offersFor } from '../lib/offers'
import { useSite } from '../lib/site'
import type { Artwork } from '../lib/types'

/** Photos of a whole room (rather than the artwork itself) fill the frame instead of hanging on the wall. */
export const isRoomShot = (url = '') => /-room(-sm)?\.webp$/.test(url)

export default function ArtCard({ art, priority = false }: { art: Artwork; priority?: boolean }) {
  const { layouts } = useSite()
  const layout = defaultOffer(art, offersFor(art, layouts))?.layout
  const price = artFromPrice(art, layouts)
  const [main, alt] = art.images
  const roomMain = isRoomShot(main)
  const hoverImg = roomMain ? art.images.find((u, i) => i > 0 && !u.includes('-poster')) : alt

  return (
    <Link to={`/artwork/${art.slug}`} className="group block" aria-label={art.title}>
      <div className="wall relative aspect-[4/5] overflow-hidden rounded-[1.1rem]">
        {main &&
          (roomMain ? (
            <img src={sm(main)} alt={art.title} loading={priority ? 'eager' : 'lazy'} className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
          ) : (
            <div className="absolute inset-[13%] flex items-center justify-center transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]">
              <img src={sm(main)} alt={art.title} loading={priority ? 'eager' : 'lazy'} className="canvas-shadow max-h-full max-w-full object-contain" />
            </div>
          ))}
        {hoverImg && (
          <img
            src={sm(hoverImg)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full scale-105 object-cover opacity-0 transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-100 group-hover:opacity-100"
          />
        )}
        {art.badge && (
          <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[0.62rem] font-medium uppercase tracking-[0.18em] ${art.badge.toLowerCase() === 'new' ? 'bg-ruby text-white' : 'bg-ink/85 text-gold-pale'}`}>
            {art.badge}
          </span>
        )}
        <span className="absolute bottom-3 right-3 translate-y-2 rounded-full bg-white/90 px-3.5 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink opacity-0 shadow-sm backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          View piece
        </span>
      </div>
      <div className="mt-4 px-0.5">
        {art.collection_name && <p className="text-[0.68rem] font-medium uppercase tracking-[0.2em] text-gold-deep">{art.collection_name}</p>}
        <h3 className="mt-1.5 font-display text-[1.45rem] leading-tight text-ink transition-colors group-hover:text-gold-deep">{art.title}</h3>
        <p className="mt-1 text-sm text-taupe">
          {price != null ? (
            <>
              From <span className="font-medium text-ink">{money(price)}</span>
            </>
          ) : (
            'Price on request'
          )}
          {layout && <span className="text-stone"> · {layout.name.split(' · ')[0]}</span>}
        </p>
      </div>
    </Link>
  )
}
