import { Link } from 'react-router'
import { ArrowRight, Lightbulb, Palette, Sofa, Users } from 'lucide-react'
import { useSite } from '../lib/site'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'

export default function About() {
  useTitle('About Us')
  const { artworks, collections } = useSite()

  const values = [
    { Icon: Palette, title: 'Art', text: 'Original designs and carefully curated collections, from sacred to contemporary.' },
    { Icon: Sofa, title: 'Space', text: 'Every piece is sized and styled to make a room feel complete.' },
    { Icon: Users, title: 'People', text: 'Homes, offices, hotels and temples, made for the people who live and gather there.' },
    { Icon: Lightbulb, title: 'Inspiration', text: 'Art that lifts the mood of a space and the people in it, every single day.' },
  ]

  return (
    <>
      <PageHeader eyebrow="Our story" title="Making walls more" script="beautiful" text="One artwork at a time." />

      <section className="container-x">
        <Reveal className="overflow-hidden rounded-[1.75rem] shadow-[0_50px_90px_-50px_rgb(30_25_19/0.7)]">
          <img src="/brand/cover.webp" alt="Sunview Wall Arts Gallery: Art, Space, People, Inspiration" className="w-full" />
        </Reveal>
      </section>

      <section className="container-x grid gap-12 py-24 lg:grid-cols-2 lg:gap-24 sm:py-32">
        <Reveal>
          <p className="eyebrow">Who we are</p>
          <h2 className="mt-4 text-5xl sm:text-6xl">
            Art Inspires <span className="italic text-gold-deep">Better Spaces</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="space-y-5 text-[1.06rem] leading-relaxed text-taupe">
          <p>
            Sunview Wall Arts Gallery was born from a simple belief: the right artwork can transform a room. We design, print, frame and deliver beautiful wall art that brings style, inspiration and personality to every
            space.
          </p>
          <p>
            Our collections celebrate what we love: the textured elegance of gold-leaf florals, the calm of a Buddha portrait, the pride of Kandyan heritage and the energy of modern abstracts. Every piece is printed on premium
            canvas, stretched by hand and checked before it leaves our studio.
          </p>
          <p>And when you can't find exactly what you imagine, we create it for you, in your colours and sized precisely for your wall.</p>
        </Reveal>
      </section>

      <section className="bg-linen py-24 sm:py-28">
        <div className="container-x">
          <div className="grid grid-cols-3 gap-4 border-b border-ink/10 pb-14 text-center">
            {[
              [artworks.length + '+', 'Ready designs'],
              [collections.length, 'Collections'],
              ['12', 'Panel layouts'],
            ].map(([n, label]) => (
              <Reveal key={String(label)}>
                <p className="font-display text-5xl text-gold-deep sm:text-7xl">{n}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-taupe">{label}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <Icon className="size-8 text-gold" strokeWidth={1.2} />
                <h3 className="mt-5 text-3xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-taupe">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-24 text-center sm:py-28">
        <Reveal>
          <p className="script text-gold text-5xl">Let's begin</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-5xl">Find the artwork your space has been waiting for</h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/gallery" className="btn btn-gold">
              Explore the gallery <ArrowRight className="size-4" />
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Talk to us
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
