import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight, Brush, Frame, Lightbulb, Palette, Printer, ShieldCheck, Sofa, Sparkles, Truck, Users } from 'lucide-react'
import { useSite } from '../lib/site'
import { fromPrice, money, sm } from '../lib/format'
import { arrange } from '../lib/layouts'
import { defaultOffer, offersFor, startIndex } from '../lib/offers'
import { useTitle } from '../hooks/useTitle'
import ArtCard, { isRoomShot } from '../components/ArtCard'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import RoomScene, { WALLS } from '../components/RoomScene'
import LayoutIcon from '../components/LayoutIcon'

const ease = [0.16, 1, 0.3, 1] as const

function Hero() {
  const { settings } = useSite()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const pillars = [
    { Icon: Palette, label: 'Art' },
    { Icon: Sofa, label: 'Space' },
    { Icon: Users, label: 'People' },
    { Icon: Lightbulb, label: 'Inspiration' },
  ]

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night text-white">
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <motion.img
          src="/brand/hero.webp"
          srcSet="/brand/hero-sm.webp 800w, /brand/hero.webp 1650w"
          sizes="100vw"
          alt="A golden lion relief artwork in a softly lit gallery"
          fetchPriority="high"
          initial={{ scale: 1.12, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease }}
          className="size-full object-cover object-[62%_30%] lg:object-[70%_35%]"
        />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(21_17_13/0.92)_0%,rgb(21_17_13/0.7)_38%,rgb(21_17_13/0.15)_70%,transparent)] max-lg:bg-[linear-gradient(180deg,rgb(21_17_13/0.35)_0%,rgb(21_17_13/0.55)_45%,rgb(21_17_13/0.95)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night/80 to-transparent" />

      <motion.div style={{ opacity: fade }} className="container-x flex flex-1 flex-col justify-end pb-10 pt-40 lg:justify-center lg:pb-0">
        <h1 className="max-w-3xl text-[3.6rem] leading-[0.92] sm:text-[5.2rem] lg:text-[6.6rem]">
          {['Art that', 'transforms', 'spaces.'].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.45 + i * 0.12, duration: 1.2, ease }}
                className={`block ${i === 1 ? 'text-gold animate-shimmer italic' : ''}`}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 1, ease }} className="mt-7 max-w-lg text-[1.08rem] leading-relaxed text-white/75">
          {settings?.intro ?? 'We design, print, frame, and deliver beautiful wall art that brings style, inspiration, and personality to every space.'}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1, ease }} className="mt-10 flex flex-wrap gap-3">
          <Link to="/gallery" className="btn btn-gold">
            Explore the gallery <ArrowRight className="size-4" />
          </Link>
          <Link to="/custom" className="btn btn-light">
            Create custom art
          </Link>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1.2 }} className="container-x pb-8 lg:pb-10">
        <div className="grid grid-cols-4 gap-2 border-t border-white/15 pt-6 sm:max-w-2xl">
          {pillars.map(({ Icon, label }) => (
            <div key={label} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
              <Icon className="size-5 text-gold-light" strokeWidth={1.4} />
              <span className="text-[0.6rem] font-medium uppercase tracking-[0.16em] text-white/80 sm:text-[0.7rem] sm:tracking-[0.24em]">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

function Marquee() {
  const words = ['Design', 'Print', 'Frame', 'Deliver', 'Art', 'Space', 'People', 'Inspiration']
  const row = [...words, ...words]
  return (
    <div className="overflow-hidden border-y border-gold/25 bg-linen py-5">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((w, i) => (
              <span key={i} className="flex items-center">
                <span className={`px-7 ${i % 2 ? 'script text-gold text-4xl' : 'font-display text-3xl italic text-ink/80'}`}>{w}</span>
                <Sparkles className="size-3.5 text-gold/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function CollectionsShowcase() {
  const { collections } = useSite()
  if (!collections.length) return null
  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="Wall art collections" title="Seven worlds of" script="art" text="From Kandyan heritage to gilded 3D florals, every collection is curated to bring a different feeling into your home." />
        <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {collections.map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 0.08}>
              {/* The posters already carry the collection title, so the name sits underneath instead of on top */}
              <Link to={`/collections/${c.slug}`} className="group block">
                <div className="card-lift overflow-hidden rounded-[1.1rem] bg-cream shadow-[0_20px_40px_-28px_rgb(30_25_19/0.5)] sm:rounded-[1.25rem]">
                  <img
                    src={sm(c.cover)}
                    alt={c.name}
                    loading="lazy"
                    className="aspect-[11/12] w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <p className="font-display text-lg leading-tight transition-colors group-hover:text-gold-deep sm:text-2xl">{c.name}</p>
                    <p className="mt-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold-deep sm:text-[0.65rem]">{c.count ?? 0} pieces</p>
                  </div>
                  <span className="mt-0.5 hidden size-9 shrink-0 place-items-center rounded-full border border-ink/15 transition-all group-hover:border-gold group-hover:bg-gold group-hover:text-white sm:grid">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={0.24}>
            <Link to="/custom" className="group block">
              <div className="card-lift flex aspect-[11/12] flex-col justify-between rounded-[1.1rem] bg-espresso p-4 text-ivory sm:rounded-[1.25rem] sm:p-6">
                <Brush className="size-7 text-gold-light" strokeWidth={1.3} />
                <div>
                  <p className="script text-gold text-3xl leading-none sm:text-4xl">Your own</p>
                  <p className="mt-2 text-xs leading-relaxed text-ivory/60">Your photo, your idea, any size.</p>
                </div>
              </div>
              <div className="mt-3 px-0.5">
                <p className="font-display text-lg leading-tight transition-colors group-hover:text-gold-deep sm:text-2xl">Custom artwork</p>
                <p className="mt-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold-deep sm:text-[0.65rem]">Made to order</p>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Featured() {
  const { artworks } = useSite()
  const featured = useMemo(() => {
    const f = artworks.filter((a) => a.featured)
    return (f.length >= 4 ? f : artworks).slice(0, 8)
  }, [artworks])
  if (!featured.length) return null
  return (
    <section className="bg-linen py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading align="left" eyebrow="Loved by our clients" title="Signature" script="pieces" className="!mx-0" />
          <Reveal>
            <Link to="/gallery" className="btn btn-outline">
              View all {artworks.length} artworks <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {featured.map((a, i) => (
            <Reveal key={a.id} delay={(i % 4) * 0.08}>
              <ArtCard art={a} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Visualiser() {
  const { artworks, layouts } = useSite()
  // Each piece with the layouts and sizes it is really sold in. A piece with no size list falls back
  // to its recommended layout only, so the preview never shows a split the artwork isn't made in.
  const pieces = useMemo(() => {
    const all = artworks
      .filter((a) => a.images[0] && !isRoomShot(a.images[0]))
      .map((a) => {
        let offers = a.options.length ? offersFor(a, layouts) : []
        if (!offers.length) {
          const rec = layouts.find((l) => l.id === a.layout_id)
          offers = rec && rec.sizes.length ? offersFor({ options: [] }, [rec]) : []
        }
        return { art: a, offers }
      })
      .filter((p) => p.offers.length)
    // Six different-looking pieces: one per panel count (1 to 5) where possible, featured pieces first,
    // never the same design twice (e.g. "Black & Gold Leaves" and "… Trio") and, where possible,
    // each from a different collection.
    type Piece = (typeof all)[number]
    const ranked = [...all].sort((a, b) => Number(b.art.featured) - Number(a.art.featured))
    const panelCount = (p: Piece) => arrange(defaultOffer(p.art, p.offers).layout.shape, 'overall', 1, 1).panels.length
    const design = (p: Piece) =>
      p.art.title
        .split(' · ')[0]
        .toLowerCase()
        .replace(/\b(trio|triptych|duo|quartet|set|column|cascade)\b/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    const picked: Piece[] = []
    const fits = (p: Piece, newCollection: boolean) =>
      !picked.includes(p) &&
      !picked.some((q) => design(q) === design(p)) &&
      (!newCollection || !picked.some((q) => q.art.collection_id === p.art.collection_id))
    for (const n of [1, 2, 3, 4, 5]) {
      const p = ranked.find((x) => panelCount(x) === n && fits(x, true)) ?? ranked.find((x) => panelCount(x) === n && fits(x, false))
      if (p) picked.push(p)
    }
    for (const newCollection of [true, false]) for (const p of ranked) if (picked.length < 6 && fits(p, newCollection)) picked.push(p)
    return picked.slice(0, 6)
  }, [artworks, layouts])
  const [artIdx, setArtIdx] = useState(0)
  const [layoutId, setLayoutId] = useState<number | null>(null)
  const [wall, setWall] = useState<string>(WALLS[0].color)
  const piece = pieces[artIdx] ?? pieces[0]
  if (!piece) return null
  const { art, offers } = piece
  const offer = offers.find((o) => o.layout.id === layoutId) ?? defaultOffer(art, offers)
  const layout = offer.layout
  const size = offer.sizes[startIndex(offer.sizes)]
  // Short names ("Three Panels"), unless the piece comes in two layouts with the same panel count
  const short = (name: string) => name.split(' · ')[0]
  const label = (name: string) => (offers.filter((o) => short(o.layout.name) === short(name)).length > 1 ? name : short(name))
  const pickArt = (i: number) => {
    setArtIdx(i)
    setLayoutId(null)
  }

  const controls = (
    <>
      <p className="label !text-ivory/50">1. Choose an artwork</p>
      <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-1 pt-1 no-scrollbar">
        {pieces.map(({ art: a }, i) => (
          <button
            key={a.id}
            onClick={() => pickArt(i)}
            className={`size-12 shrink-0 overflow-hidden rounded-lg ring-2 ring-offset-2 ring-offset-espresso transition-all sm:size-14 ${i === artIdx ? 'ring-gold' : 'opacity-60 ring-transparent hover:opacity-100'}`}
            aria-label={a.title}
            aria-pressed={i === artIdx}
          >
            <img src={sm(a.images[0])} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
      <p className="label mt-5 !text-ivory/50 sm:mt-6">2. Choose a layout</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {offers.map(({ layout: l }) => (
          <button
            key={l.id}
            onClick={() => setLayoutId(l.id)}
            aria-pressed={l.id === layout.id}
            className={`flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-xs transition-all ${l.id === layout.id ? 'border-gold bg-gold text-white' : 'border-white/20 text-ivory/75 hover:border-white/50'}`}
          >
            <LayoutIcon layout={l} className="h-4 w-6" />
            {label(l.name)}
          </button>
        ))}
      </div>
      <p className="label mt-5 !text-ivory/50 sm:mt-6">3. Your wall colour</p>
      <div className="mt-2 flex gap-3">
        {WALLS.map((w) => (
          <button
            key={w.color}
            onClick={() => setWall(w.color)}
            title={w.name}
            aria-label={w.name}
            aria-pressed={wall === w.color}
            className={`size-9 rounded-full ring-2 ring-offset-2 ring-offset-espresso transition sm:size-8 ${wall === w.color ? 'ring-gold' : 'ring-transparent'}`}
            style={{ background: w.color }}
          />
        ))}
      </div>
    </>
  )

  return (
    // overflow-clip (not hidden) so the preview can stay pinned while scrolling on phones
    <section className="relative overflow-clip bg-espresso py-20 text-ivory sm:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 size-[36rem] rounded-full bg-gold/10 blur-3xl" />
      {/* Phones: heading, then the room preview pinned under the menu bar while the choices scroll underneath.
          Desktop: choices on the left, preview on the right. */}
      <div className="container-x relative lg:grid lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-x-14">
        <SectionHeading
          light
          align="left"
          eyebrow="Try before you buy"
          title="See it on"
          script="your wall"
          text="Every Sunview piece can be printed as one canvas or split across two, three, four or five panels. Pick a layout and see it to scale."
          className="lg:col-start-1 lg:row-start-1 lg:self-end"
        />
        <div className="sticky top-16 z-10 -mx-5 mt-8 bg-espresso/95 px-5 pb-4 pt-3 backdrop-blur-md lg:static lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:m-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <RoomScene image={art.images[0]} layout={layout} size={size} wall={wall} className="shadow-[0_30px_60px_-30px_rgb(0_0_0/0.7)]" />
          <div className="mt-3 flex items-center justify-between gap-3 text-sm lg:mt-5 lg:flex-wrap">
            <p className="min-w-0 truncate text-ivory/70 lg:whitespace-normal">
              <span className="font-display text-lg text-ivory lg:text-xl">{art.title}</span>
              <span className="hidden sm:inline">
                {' '}
                · {layout.name} · {size.w} × {size.h} in
              </span>
            </p>
            <Link to={`/artwork/${art.slug}`} className="link-underline shrink-0 text-gold-light">
              Customise →
            </Link>
          </div>
        </div>
        <div className="mt-6 lg:col-start-1 lg:row-start-2 lg:mt-10 lg:self-start">{controls}</div>
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    { Icon: Brush, title: 'Design', text: 'Choose from our collections or share your own idea. Our designers prepare the artwork for your exact wall.' },
    { Icon: Printer, title: 'Print', text: 'Printed on premium canvas with rich, fade-resistant inks that keep colour and texture detail crisp.' },
    { Icon: Frame, title: 'Frame', text: 'Hand-stretched over sturdy frames with neat edges. Single canvas or perfectly matched multi-panel sets.' },
    { Icon: Truck, title: 'Deliver', text: 'Carefully packed and delivered island-wide, ready to hang the day it arrives.' },
  ]
  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="How we work" title="From idea to wall," script="beautifully" text="We take care of every step, so all you have to do is choose the spot." />
        <div className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="rule-gold absolute left-[12%] right-[12%] top-9 hidden lg:block" />
          {steps.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.1} className="relative text-center">
              <div className="relative mx-auto grid size-[4.5rem] place-items-center rounded-full border border-gold/40 bg-ivory">
                <Icon className="size-7 text-gold-deep" strokeWidth={1.3} />
                <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-ink text-[0.65rem] font-medium text-ivory">{i + 1}</span>
              </div>
              <h3 className="mt-6 text-3xl">{title}</h3>
              <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-taupe">{text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function LifestyleStrip() {
  const { artworks } = useSite()
  const rooms = useMemo(() => artworks.flatMap((a) => a.images.filter((u) => isRoomShot(u)).slice(0, 1).map((u) => ({ u, a }))).slice(0, 14), [artworks])
  if (rooms.length < 4) return null
  const row = [...rooms, ...rooms]
  return (
    <section className="overflow-hidden bg-linen py-24 sm:py-28">
      <div className="container-x">
        <SectionHeading eyebrow="Seen on walls" title="Spaces we've" script="transformed" />
      </div>
      <div className="mt-14 flex w-max animate-[marquee_70s_linear_infinite] gap-4 hover:[animation-play-state:paused]">
        {row.map(({ u, a }, i) => (
          <Link key={i} to={`/artwork/${a.slug}`} className="group relative block h-64 w-80 shrink-0 overflow-hidden rounded-2xl sm:h-80 sm:w-[25rem]" aria-hidden={i >= rooms.length} tabIndex={i >= rooms.length ? -1 : 0}>
            <img src={sm(u)} alt={a.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/70 to-transparent p-4 pt-10 font-display text-xl text-white opacity-0 transition-opacity group-hover:opacity-100">{a.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Promise() {
  const points = [
    { Icon: ShieldCheck, title: 'Premium canvas', text: 'Museum-grade print quality' },
    { Icon: Frame, title: 'Ready to hang', text: 'Framed, with hooks included' },
    { Icon: Truck, title: 'Island-wide delivery', text: 'Packed with care, to your door' },
    { Icon: Sparkles, title: 'Custom sizes', text: 'Made to fit your exact wall' },
  ]
  return (
    <section className="border-y border-ink/[0.07] bg-ivory">
      <div className="container-x grid grid-cols-2 lg:grid-cols-4">
        {points.map(({ Icon, title, text }, i) => (
          <div key={title} className={`flex flex-col items-start gap-2.5 py-6 sm:flex-row sm:items-center sm:gap-4 sm:py-8 ${i % 2 ? 'pl-4 sm:pl-8' : 'pr-4'} ${i > 0 ? 'lg:border-l lg:border-ink/[0.07] lg:pl-8' : ''}`}>
            <Icon className="size-7 shrink-0 text-gold" strokeWidth={1.2} />
            <div>
              <p className="font-display text-xl leading-tight">{title}</p>
              <p className="text-xs text-taupe">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SizesAndCustom() {
  const { layouts } = useSite()
  const min = Math.min(...layouts.map((l) => fromPrice(l) ?? Infinity))
  return (
    <section className="py-24 sm:py-32">
      <div className="container-x grid gap-6 lg:grid-cols-2">
        <Reveal className="flex flex-col justify-between rounded-[1.5rem] border border-gold/25 bg-linen p-8 sm:p-12">
          <div>
            <p className="eyebrow">Sizes & prices</p>
            <h3 className="mt-4 text-5xl">
              Honest prices, <span className="italic text-gold-deep">every size</span>
            </h3>
            <p className="mt-4 max-w-md text-taupe">
              {layouts.length} layouts, from a single canvas to five-panel statement sets.{Number.isFinite(min) && <> Framed pieces start from <strong className="font-medium text-ink">{money(min)}</strong>.</>}
            </p>
          </div>
          <div className="mt-10 flex flex-wrap items-end gap-5 text-gold-deep/70">
            {layouts.slice(0, 8).map((l) => (
              <LayoutIcon key={l.id} layout={l} className="h-9 w-14" />
            ))}
          </div>
          <Link to="/sizes" className="btn btn-dark mt-10 self-start">
            See the price list <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="relative min-h-[28rem] overflow-hidden rounded-[1.5rem] bg-night text-white">
          <img src="/brand/cover.webp" alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[30%_center] opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/10" />
          <div className="relative flex h-full flex-col justify-end p-8 sm:p-12">
            <p className="script text-gold text-5xl">Made for you</p>
            <h3 className="mt-2 text-5xl">Turn your idea into art</h3>
            <p className="mt-4 max-w-md text-white/70">Family portraits, a favourite place, your company logo or a design you've dreamed of. Send us a photo and your wall size, and we'll create it.</p>
            <Link to="/custom" className="btn btn-gold mt-8 self-start">
              Start a custom order <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  useTitle()
  const { loading } = useSite()
  return (
    <>
      <Hero />
      <Marquee />
      {!loading && (
        <>
          <CollectionsShowcase />
          <Featured />
          <Visualiser />
          <Process />
          <Promise />
          <LifestyleStrip />
          <SizesAndCustom />
        </>
      )}
    </>
  )
}
