import { Link, useParams } from 'react-router'
import { motion } from 'motion/react'
import { ArrowLeft, Brush } from 'lucide-react'
import { useSite } from '../lib/site'
import { useTitle } from '../hooks/useTitle'
import ArtCard from '../components/ArtCard'
import Reveal from '../components/Reveal'
import { PageLoader } from '../components/Loader'
import NotFound from './NotFound'

const ease = [0.16, 1, 0.3, 1] as const

export default function CollectionDetail() {
  const { slug } = useParams()
  const { collections, artworks, loading } = useSite()
  const c = collections.find((x) => x.slug === slug)
  useTitle(c?.name)
  if (loading) return <PageLoader />
  if (!c) return <NotFound />
  const pieces = artworks.filter((a) => a.collection_id === c.id)
  const others = collections.filter((x) => x.id !== c.id)

  return (
    <>
      <header className="relative overflow-hidden bg-linen pb-6 pt-[7.5rem] sm:pb-16 sm:pt-40">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Link to="/collections" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-stone hover:text-ink">
              <ArrowLeft className="size-3.5" /> All collections
            </Link>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }} className="mt-4 text-5xl leading-[0.95] sm:mt-6 sm:text-7xl lg:text-[5.5rem]">
              {c.name.replace(/ Art$/, '')}
              <span className="script text-gold block text-[0.9em]">Collection</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }} className="mt-4 max-w-xl text-[1.06rem] leading-relaxed text-taupe max-sm:line-clamp-3 sm:mt-6">
              {c.description}
            </motion.p>
            {c.styles.length > 0 && (
              <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.3 }} className="mt-8 flex flex-wrap gap-2 max-sm:hidden">
                {c.styles.map((s) => (
                  <li key={s} className="rounded-full border border-gold/40 bg-ivory px-4 py-1.5 text-sm text-taupe">
                    {s}
                  </li>
                ))}
              </motion.ul>
            )}
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease }} className="mx-auto w-full max-w-md max-sm:hidden lg:max-w-none">
            <img src={c.cover} alt={c.name} className="w-full rounded-[1.5rem] shadow-[0_40px_70px_-35px_rgb(30_25_19/0.6)]" />
          </motion.div>
        </div>
      </header>

      <section className="container-x pb-20 pt-6 sm:py-20">
        <p className="mb-4 text-sm text-stone sm:mb-10">
          {pieces.length} {pieces.length === 1 ? 'artwork' : 'artworks'} in this collection
        </p>
        {pieces.length === 0 ? (
          <p className="py-16 text-center text-taupe">New pieces are coming to this collection soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 xl:grid-cols-4">
            {pieces.map((a, i) => (
              <Reveal key={a.id} delay={(i % 4) * 0.06} y={18}>
                <ArtCard art={a} priority={i < 4} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-24 flex flex-col items-center gap-6 rounded-[1.5rem] bg-espresso px-8 py-14 text-center text-ivory sm:flex-row sm:text-left">
          <Brush className="size-10 shrink-0 text-gold-light" strokeWidth={1.2} />
          <div className="flex-1">
            <p className="font-display text-3xl">Don't see exactly what you want?</p>
            <p className="mt-1 text-ivory/65">We'll design a {c.name.toLowerCase()} piece in your colours and the exact size of your wall.</p>
          </div>
          <Link to="/custom" className="btn btn-gold">
            Request custom art
          </Link>
        </Reveal>
      </section>

      <section className="border-t border-ink/[0.07] py-16">
        <div className="container-x">
          <p className="eyebrow text-center">Other collections</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {others.map((o) => (
              <Link key={o.id} to={`/collections/${o.slug}`} className="rounded-full border border-ink/12 px-5 py-2.5 font-display text-lg transition-colors hover:border-ink hover:bg-ink hover:text-ivory">
                {o.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
