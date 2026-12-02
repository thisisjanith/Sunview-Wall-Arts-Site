import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Check, ChevronLeft, ChevronRight, Expand, Frame, Share2, ShoppingBag, Truck, Wallet, X } from 'lucide-react'
import { useSite } from '../lib/site'
import { useCart } from '../lib/cart'
import { cm, money, sizeLabel, sm, whatsappLink } from '../lib/format'
import { useTitle } from '../hooks/useTitle'
import { useScrollLock } from '../hooks/useLenis'
import PanelArt from '../components/PanelArt'
import RoomScene, { WALLS } from '../components/RoomScene'
import LayoutIcon from '../components/LayoutIcon'
import ArtCard, { isRoomShot } from '../components/ArtCard'
import Reveal from '../components/Reveal'
import { QtyStepper } from '../components/CartDrawer'
import { WhatsAppIcon } from '../components/BrandIcons'
import { PageLoader } from '../components/Loader'
import NotFound from './NotFound'
import { arrange } from '../lib/layouts'
import { defaultOffer, offersFor, startIndex } from '../lib/offers'
import type { Layout, Size } from '../lib/types'

type View = 'preview' | 'room' | 'photos'

function Lightbox({ images, index, onClose, onIndex }: { images: string[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  useScrollLock(true)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % images.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, images.length, onClose, onIndex])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 p-4" onClick={onClose} role="dialog" aria-label="Image viewer">
      <AnimatePresence mode="wait">
        <motion.img
          key={images[index]}
          src={images[index]}
          alt=""
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="max-h-[88dvh] max-w-full rounded-lg object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </AnimatePresence>
      <button onClick={onClose} className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
        <X className="size-5" />
      </button>
      {images.length > 1 && (
        <>
          <button onClick={(e) => (e.stopPropagation(), onIndex((index - 1 + images.length) % images.length))} className="absolute left-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={(e) => (e.stopPropagation(), onIndex((index + 1) % images.length))} className="absolute right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next">
            <ChevronRight className="size-6" />
          </button>
          <p className="absolute bottom-5 text-sm text-white/60">
            {index + 1} / {images.length}
          </p>
        </>
      )}
    </motion.div>
  )
}

export default function ArtworkPage() {
  const { slug } = useParams()
  const { artworks, layouts, settings, loading } = useSite()
  const cart = useCart()
  const art = artworks.find((a) => a.slug === slug)
  useTitle(art?.title)

  const canPreview = Boolean(art?.images[0] && !isRoomShot(art.images[0]))
  const [view, setView] = useState<View>('preview')
  const [layoutId, setLayoutId] = useState<number | null>(null)
  const [sizeIndex, setSizeIndex] = useState(0)
  const [qty, setQty] = useState(1)
  const [wall, setWall] = useState<string>(WALLS[0].color)
  const [lightbox, setLightbox] = useState<number | null>(null)

  // Only the layouts and sizes printed for this piece (sizes smallest first)
  const offers = useMemo(() => offersFor(art, layouts), [art, layouts])

  // Reset choices when moving between artworks
  useEffect(() => {
    if (!art) return
    const def = defaultOffer(art, offers)
    setLayoutId(def?.layout.id ?? null)
    setSizeIndex(def ? startIndex(def.sizes) : 0)
    setQty(1)
    setView(art.images[0] && !isRoomShot(art.images[0]) ? 'preview' : 'photos')
  }, [art?.id, offers.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const offer = offers.find((o) => o.layout.id === layoutId) ?? defaultOffer(art, offers)
  const layout = offer?.layout
  const size = offer?.sizes[Math.min(sizeIndex, offer.sizes.length - 1)]

  const related = useMemo(() => {
    if (!art) return []
    const same = artworks.filter((a) => a.id !== art.id && a.collection_id === art.collection_id)
    const other = artworks.filter((a) => a.id !== art.id && a.collection_id !== art.collection_id && a.featured)
    return [...same, ...other].slice(0, 4)
  }, [art, artworks])

  if (loading) return <PageLoader />
  if (!art) return <NotFound />

  const photos = art.images
  const choose = (id: number) => {
    const o = offers.find((x) => x.layout.id === id)
    setLayoutId(id)
    if (o) setSizeIndex(startIndex(o.sizes))
  }

  const addToCart = () => {
    if (!layout || !size) return
    cart.add(
      {
        artworkId: art.id,
        slug: art.slug,
        title: art.title,
        image: art.images[0] ?? '',
        layoutId: layout.id,
        layoutName: layout.name,
        sizeIndex: layout.sizes.indexOf(size),
        sizeLabel: sizeLabel(layout, size),
        price: size.price,
      },
      qty,
    )
    toast.success('Added to your selection', {
      description: `${art.title} · ${layout.name} · ${sizeLabel(layout, size)}`,
      action: { label: 'View cart', onClick: () => cart.setOpen(true) },
    })
  }

  // The page link goes first: WhatsApp turns it into a preview card with the artwork picture
  const whatsappText = layout && size
    ? `${window.location.origin}/artwork/${art.slug}\n\nHi Sunview! I'm interested in "${art.title}"${art.code ? ` (${art.code})` : ''}.\nLayout: ${layout.name}\nSize: ${sizeLabel(layout, size)}\nPrice: ${money(size.price)}\nQuantity: ${qty}`
    : ''

  const share = async () => {
    const data = { title: art.title, text: `${art.title} by Sunview Wall Arts Gallery`, url: window.location.href }
    try {
      if (navigator.share) await navigator.share(data)
      else {
        await navigator.clipboard.writeText(data.url)
        toast.success('Link copied')
      }
    } catch {
      /* cancelled */
    }
  }

  const views: { id: View; label: string }[] = [
    ...(canPreview ? [{ id: 'preview' as const, label: 'Preview' }, { id: 'room' as const, label: 'In a room' }] : []),
    { id: 'photos', label: `Photos (${photos.length})` },
  ]

  return (
    <div className="pb-36 pt-28 sm:pt-36 lg:pb-24">
      <div className="container-x">
        <nav className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-stone">
          <Link to="/gallery" className="hover:text-ink">
            Gallery
          </Link>
          {art.collection_slug && (
            <>
              <span>/</span>
              <Link to={`/collections/${art.collection_slug}`} className="hover:text-ink">
                {art.collection_name}
              </Link>
            </>
          )}
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16 [&>*]:min-w-0">
          {/* ---------- Viewer ---------- */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex gap-1 rounded-full border border-ink/10 bg-linen p-1 text-xs font-medium uppercase tracking-[0.14em] sm:inline-flex">
              {views.map((v) => (
                <button key={v.id} onClick={() => setView(v.id)} className={`flex-1 rounded-full px-4 py-2.5 transition-all sm:flex-none ${view === v.id ? 'bg-ink text-ivory' : 'text-taupe hover:text-ink'}`}>
                  {v.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <AnimatePresence mode="wait">
                {view === 'preview' && layout && size && (
                  <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="wall relative grid aspect-[5/4] place-items-center overflow-hidden rounded-[1.4rem] p-[8%]">
                    <div className="flex size-full items-center justify-center">
                      <PreviewFit image={art.images[0]} layout={layout} size={size} />
                    </div>
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/70 px-3 py-1 text-[0.68rem] tracking-wide text-taupe backdrop-blur">
                      {layout.name} · {sizeLabel(layout, size)}
                    </span>
                  </motion.div>
                )}
                {view === 'room' && layout && size && (
                  <motion.div key="room" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <RoomScene image={art.images[0]} layout={layout} size={size} wall={wall} />
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-xs uppercase tracking-[0.16em] text-stone">Wall colour</span>
                      {WALLS.map((w) => (
                        <button key={w.color} onClick={() => setWall(w.color)} title={w.name} aria-label={w.name} className={`size-7 rounded-full ring-2 ring-offset-2 ring-offset-ivory transition ${wall === w.color ? 'ring-gold' : 'ring-transparent'}`} style={{ background: w.color }} />
                      ))}
                    </div>
                  </motion.div>
                )}
                {view === 'photos' && (
                  <motion.div key="photos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="grid grid-cols-2 gap-3">
                    {photos.map((p, i) => (
                      <button key={p} onClick={() => setLightbox(i)} className={`group relative overflow-hidden rounded-2xl bg-cream ${i === 0 ? 'col-span-2' : ''}`}>
                        <img src={i === 0 ? p : sm(p)} alt={`${art.title}, photo ${i + 1}`} className={`w-full transition-transform duration-700 group-hover:scale-[1.03] ${i === 0 ? 'max-h-[34rem] object-contain' : 'aspect-square object-cover'}`} />
                        <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/80 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                          <Expand className="size-4" />
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- Details & configurator ---------- */}
          <div>
            {art.collection_name && <p className="eyebrow">{art.collection_name}</p>}
            <h1 className="mt-3 text-[2.6rem] leading-[1.02] sm:text-6xl">{art.title}</h1>
            <div className="mt-3 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-stone">
              {art.code && <span>Ref. {art.code}</span>}
              {art.badge && <span className="rounded-full bg-ink px-2.5 py-1 text-[0.6rem] text-gold-pale">{art.badge}</span>}
              <button onClick={share} className="ml-auto flex items-center gap-1.5 hover:text-ink">
                <Share2 className="size-3.5" /> Share
              </button>
            </div>
            {art.description && <p className="mt-6 text-[1.05rem] leading-relaxed text-taupe">{art.description}</p>}

            <div className="mt-8 flex items-baseline gap-3 border-y border-ink/10 py-6">
              <span className="font-display text-5xl">{money(size?.price ?? null)}</span>
              {size?.price != null && <span className="text-sm text-stone">framed & ready to hang</span>}
            </div>

            {/* Layout */}
            <div className="mt-8">
              <div className="flex items-baseline justify-between">
                <p className="label">{offers.length > 1 ? 'Layout' : 'Layout available'}</p>
                <Link to="/sizes" className="text-xs text-gold-deep underline-offset-4 hover:underline">
                  Compare all sizes
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {offers.map(({ layout: l }) => (
                  <button
                    key={l.id}
                    onClick={() => choose(l.id)}
                    title={l.name}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-center transition-all sm:gap-2 sm:px-2 sm:py-3 ${
                      l.id === layout?.id ? 'border-gold bg-gold/10 text-gold-deep shadow-[0_0_0_1px_var(--color-gold)]' : 'border-ink/10 text-stone hover:border-ink/30 hover:text-ink'
                    }`}
                  >
                    <LayoutIcon layout={l} className="h-6 w-9 sm:h-7 sm:w-11" />
                    <span className="text-[0.6rem] leading-tight text-ink sm:text-[0.66rem]">
                      {l.name.split(' · ').map((part) => (
                        <span key={part} className="block">
                          {part}
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            {offer && layout && (
              <div className="mt-7">
                <p className="label">
                  Size {layout.measure === 'panel' && <span className="normal-case tracking-normal text-stone">(per panel)</span>}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {offer.sizes.map((s, i) => {
                    const active = s === size
                    return (
                      <button
                        key={i}
                        onClick={() => setSizeIndex(i)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${active ? 'border-ink bg-ink text-ivory' : 'border-ink/12 hover:border-ink/40'}`}
                      >
                        <span>
                          <span className="block text-sm font-medium">{sizeLabel(layout, s)}</span>
                          <span className={`block text-xs ${active ? 'text-ivory/60' : 'text-stone'}`}>
                            {cm(s.w)} × {cm(s.h)} cm
                          </span>
                        </span>
                        <span className={`text-sm ${active ? 'text-gold-light' : 'text-taupe'}`}>{s.price == null ? 'On request' : money(s.price)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(20, n)))} />
              {settings?.whatsapp ? (
                <a href={whatsappLink(settings.whatsapp, whatsappText)} target="_blank" rel="noreferrer" className="btn flex-1 bg-[#1faa53] text-white hover:bg-[#178a43]">
                  <WhatsAppIcon className="size-4" /> Order on WhatsApp
                </a>
              ) : (
                <button onClick={addToCart} disabled={!layout || !size} className="btn btn-gold flex-1">
                  <ShoppingBag className="size-4" /> Add to cart
                </button>
              )}
            </div>
            {settings?.whatsapp && (
              <button onClick={addToCart} disabled={!layout || !size} className="btn btn-outline mt-3 w-full">
                <ShoppingBag className="size-4" /> Add to cart
              </button>
            )}
            <p className="mt-3 text-center text-xs leading-relaxed text-stone">Ordering several pieces? Add them to your cart and send them together. No online payment: we confirm everything with you on WhatsApp.</p>

            <ul className="mt-8 space-y-4 rounded-2xl bg-linen p-6 text-sm">
              <li className="flex gap-3">
                <Frame className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.4} />
                <span className="text-taupe">
                  <strong className="font-medium text-ink">Printed & framed to order.</strong> Premium canvas, stretched by hand and ready to hang.
                </span>
              </li>
              {settings?.deliveryNote && (
                <li className="flex gap-3">
                  <Truck className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.4} />
                  <span className="text-taupe">{settings.deliveryNote}</span>
                </li>
              )}
              {settings?.paymentNote && (
                <li className="flex gap-3">
                  <Wallet className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.4} />
                  <span className="text-taupe">{settings.paymentNote}</span>
                </li>
              )}
              <li className="flex gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.4} />
                <span className="text-taupe">
                  Need a different size or colours?{' '}
                  <Link to="/custom" className="text-ink underline underline-offset-4">
                    Ask for a custom version
                  </Link>
                  .
                </span>
              </li>
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-28">
            <Reveal className="flex items-end justify-between gap-4">
              <h2 className="text-4xl sm:text-5xl">
                You may also <span className="script text-gold">love</span>
              </h2>
              {art.collection_slug && (
                <Link to={`/collections/${art.collection_slug}`} className="link-underline hidden text-sm uppercase tracking-[0.16em] sm:block">
                  More from this collection
                </Link>
              )}
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {related.map((a, i) => (
                <Reveal key={a.id} delay={i * 0.06}>
                  <ArtCard art={a} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Phones: order bar pinned to the bottom with a live mini preview of the chosen layout */}
      {layout && size && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-ivory/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-18px_rgb(30_25_19/0.45)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="wall grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg p-1.5">
              <MiniPreview image={art.images[0]} layout={layout} size={size} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl leading-none">{money(size.price)}</p>
              <p className="mt-1 truncate text-[0.68rem] text-taupe">
                {layout.name.split(' · ')[0]} · {sizeLabel(layout, size)}
              </p>
            </div>
            <button onClick={addToCart} className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/15 text-ink" aria-label="Add to cart">
              <ShoppingBag className="size-[1.1rem]" />
            </button>
            {settings?.whatsapp && (
              <a href={whatsappLink(settings.whatsapp, whatsappText)} target="_blank" rel="noreferrer" className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#1faa53] px-4 text-sm font-medium text-white">
                <WhatsAppIcon className="size-4" /> Order
              </a>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>{lightbox !== null && <Lightbox images={photos} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />}</AnimatePresence>
    </div>
  )
}

/** Fits the panel preview inside the 5:4 frame whatever its proportions (tall, wide or square). */
function PreviewFit({ image, layout, size }: { image: string; layout: Pick<Layout, 'shape' | 'measure'>; size: Size }) {
  const { W, H } = arrange(layout.shape, layout.measure, size.w, size.h)
  const boxRatio = 5 / 4
  const widthPct = W / H >= boxRatio ? 100 : (W / H / boxRatio) * 100
  return (
    <div style={{ width: `${widthPct}%` }} className="transition-[width] duration-500">
      <PanelArt image={image} layout={layout} size={size} />
    </div>
  )
}

/** Tiny square preview used in the phone order bar. */
function MiniPreview({ image, layout, size }: { image: string; layout: Pick<Layout, 'shape' | 'measure'>; size: Size }) {
  const { W, H } = arrange(layout.shape, layout.measure, size.w, size.h)
  return (
    <div style={{ width: `${W >= H ? 100 : (W / H) * 100}%` }}>
      <PanelArt image={image} layout={layout} size={size} shadow={false} />
    </div>
  )
}
