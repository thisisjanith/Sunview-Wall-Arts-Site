import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Ruler } from 'lucide-react'
import { useSite } from '../lib/site'
import { cm, money, sizeLabel } from '../lib/format'
import { arrange } from '../lib/layouts'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import LayoutIcon from '../components/LayoutIcon'
import Reveal from '../components/Reveal'
import { PageLoader } from '../components/Loader'

const FURNITURE = [
  { label: '3-seater sofa', inches: 84 },
  { label: '2-seater sofa', inches: 64 },
  { label: 'King bed', inches: 76 },
  { label: 'Queen bed', inches: 60 },
  { label: 'Console / TV unit', inches: 60 },
  { label: 'Dining table', inches: 72 },
]

function SizeFinder() {
  const { layouts } = useSite()
  const [width, setWidth] = useState(84)
  const [unit, setUnit] = useState<'in' | 'cm'>('in')
  const inches = unit === 'in' ? width : width / 2.54

  // Rule of thumb: artwork should span roughly 55–80% of the furniture below it
  const matches = useMemo(() => {
    const lo = inches * 0.55
    const hi = inches * 0.8
    const ideal = inches * (2 / 3)
    return layouts
      .flatMap((l) => l.sizes.map((s) => ({ l, s, W: arrange(l.shape, l.measure, s.w, s.h).W })))
      .filter((m) => m.W >= lo && m.W <= hi)
      .sort((a, b) => Math.abs(a.W - ideal) - Math.abs(b.W - ideal))
      .slice(0, 6)
  }, [layouts, inches])

  return (
    <div className="rounded-[1.5rem] bg-espresso p-6 text-ivory sm:p-10">
      <div className="flex items-center gap-3">
        <Ruler className="size-6 text-gold-light" strokeWidth={1.4} />
        <h2 className="text-4xl">Size finder</h2>
      </div>
      <p className="mt-3 max-w-xl text-ivory/65">Measure the sofa, bed or console the art will hang above. Designers recommend art that spans about two-thirds of its width.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {FURNITURE.map((f) => (
          <button
            key={f.label}
            onClick={() => {
              setUnit('in')
              setWidth(f.inches)
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition ${unit === 'in' && width === f.inches ? 'border-gold bg-gold text-white' : 'border-white/20 text-ivory/70 hover:border-white/50'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <label className="flex-1">
          <span className="sr-only">Furniture width</span>
          <input type="range" min={unit === 'in' ? 24 : 60} max={unit === 'in' ? 140 : 355} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full accent-[var(--color-gold)]" />
        </label>
        <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value) || 0)} className="w-20 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-center" aria-label="Width" />
        <div className="flex overflow-hidden rounded-lg border border-white/20 text-xs">
          {(['in', 'cm'] as const).map((u) => (
            <button
              key={u}
              onClick={() => {
                if (u === unit) return
                setWidth(Math.round(u === 'cm' ? width * 2.54 : width / 2.54))
                setUnit(u)
              }}
              className={`px-3 py-2 ${unit === u ? 'bg-gold text-white' : 'text-ivory/70'}`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm text-ivory/55">Best matches for {Math.round(inches)} in ({cm(inches)} cm) wide furniture:</p>
      {matches.length === 0 ? (
        <p className="mt-3 text-gold-light">No standard size fits perfectly. We can make a custom size for you.</p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map(({ l, s, W }, i) => (
            <li key={i} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-3">
              <LayoutIcon layout={l} className="h-8 w-12 shrink-0 text-gold-light" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{l.name}</p>
                <p className="text-xs text-ivory/55">
                  {sizeLabel(l, s)} · {Math.round(W)} in wide
                </p>
              </div>
              <span className="text-sm text-gold-light">{money(s.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Sizes() {
  useTitle('Sizes & Prices')
  const { layouts, loading } = useSite()
  if (loading) return <PageLoader />

  return (
    <>
      <PageHeader eyebrow="Sizes & prices" title="Every layout," script="clearly priced" text="All prices are for printed, framed canvas that arrives ready to hang. Any artwork in our gallery can be made in any of these layouts." />
      <div className="container-x pb-28">
        <Reveal>
          <SizeFinder />
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {layouts.map((l, i) => (
            <Reveal key={l.id} delay={(i % 3) * 0.06} className="flex flex-col rounded-[1.4rem] border border-ink/[0.08] bg-linen p-6 sm:p-7">
              <div className="wall grid h-40 place-items-center rounded-xl text-gold-deep/80">
                <LayoutIcon layout={l} className="h-24 w-40 drop-shadow-[0_10px_12px_rgb(40_28_12/0.25)]" />
              </div>
              <h3 className="mt-6 text-3xl">{l.name}</h3>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-stone">{l.measure === 'panel' ? 'Sizes shown per panel' : 'Overall size of the arrangement'}</p>
              <table className="mt-5 w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-left text-[0.68rem] uppercase tracking-[0.16em] text-stone">
                    <th className="pb-2 font-medium">Inches</th>
                    <th className="pb-2 font-medium">Centimetres</th>
                    <th className="pb-2 text-right font-medium">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {l.sizes.map((s, j) => (
                    <tr key={j} className="border-b border-ink/[0.06] last:border-0">
                      <td className="py-2.5 font-medium">
                        {s.w} × {s.h}
                      </td>
                      <td className="py-2.5 text-taupe">
                        {cm(s.w)} × {cm(s.h)}
                      </td>
                      <td className="py-2.5 text-right">{s.price == null ? <span className="text-stone">On request</span> : money(s.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16 text-center">
          <p className="font-display text-3xl">Need a size that isn't listed?</p>
          <p className="mt-2 text-taupe">We print to any size. Tell us your wall measurements and we'll quote you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/custom" className="btn btn-gold">
              Request a custom size
            </Link>
            <Link to="/gallery" className="btn btn-outline">
              Browse artworks
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  )
}
