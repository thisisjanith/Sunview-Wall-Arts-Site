import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useSite } from '../lib/site'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import { PageLoader } from '../components/Loader'
import { sm } from '../lib/format'

export default function Collections() {
  useTitle('Collections')
  const { collections, artworks, loading } = useSite()
  if (loading) return <PageLoader />

  return (
    <>
      <PageHeader eyebrow="Wall art collections" title="Curated for every" script="feeling" text="Seven collections, each with its own mood. Wander through them, or let us create something entirely yours." />
      <div className="container-x space-y-24 pb-28 sm:space-y-32">
        {collections.map((c, i) => {
          const pieces = artworks.filter((a) => a.collection_id === c.id).slice(0, 3)
          const flip = i % 2 === 1
          return (
            <section key={c.id} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={flip ? 'lg:order-2' : ''}>
                <Link to={`/collections/${c.slug}`} className="group block overflow-hidden rounded-[1.5rem] shadow-[0_40px_70px_-40px_rgb(30_25_19/0.6)]">
                  <img src={c.cover} alt={c.name} loading={i < 2 ? 'eager' : 'lazy'} className="w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" />
                </Link>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="eyebrow">
                  Collection {String(i + 1).padStart(2, '0')} · {c.count ?? 0} pieces
                </p>
                <h2 className="mt-4 text-5xl sm:text-6xl">{c.name}</h2>
                <p className="script text-gold mt-2 text-4xl">{c.tagline}</p>
                <p className="mt-6 text-[1.05rem] leading-relaxed text-taupe">{c.description}</p>
                {c.styles.length > 0 && (
                  <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {c.styles.map((s) => (
                      <li key={s} className="flex items-center gap-2.5">
                        <span className="size-1.5 rotate-45 bg-gold" />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                {pieces.length > 0 && (
                  <div className="mt-8 flex gap-3">
                    {pieces.map((a) => (
                      <Link key={a.id} to={`/artwork/${a.slug}`} className="wall grid size-20 place-items-center overflow-hidden rounded-xl p-2 transition-transform hover:-translate-y-1 sm:size-24" title={a.title}>
                        <img src={sm(a.images[0])} alt={a.title} loading="lazy" className="canvas-shadow max-h-full max-w-full object-contain" />
                      </Link>
                    ))}
                  </div>
                )}
                <Link to={`/collections/${c.slug}`} className="btn btn-dark mt-9">
                  Explore collection <ArrowRight className="size-4" />
                </Link>
              </Reveal>
            </section>
          )
        })}
      </div>
    </>
  )
}
