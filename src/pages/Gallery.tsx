import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useSite } from '../lib/site'
import { artFromPrice, offersFor } from '../lib/offers'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import ArtCard from '../components/ArtCard'
import Reveal from '../components/Reveal'
import { PageLoader } from '../components/Loader'
import type { Artwork } from '../lib/types'

const SORTS = {
  featured: 'Featured',
  newest: 'Newest first',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name A–Z',
} as const
type SortKey = keyof typeof SORTS

const PANEL_FILTERS = {
  all: 'Any layout',
  single: 'Single canvas',
  multi: 'Multi-panel sets',
} as const
type PanelKey = keyof typeof PANEL_FILTERS

export default function Gallery() {
  useTitle('Gallery')
  const { artworks, collections, layouts, loading } = useSite()
  const [params, setParams] = useSearchParams()
  const col = params.get('c') ?? ''
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') as SortKey) || 'featured'
  const panels = (params.get('panels') as PanelKey) || 'all'

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    const price = (a: Artwork) => artFromPrice(a, layouts) ?? Infinity
    let out = artworks.filter((a) => {
      if (col && a.collection_slug !== col) return false
      if (panels !== 'all') {
        // Matches if any of the layouts the piece is offered in fits the filter
        const shapes = offersFor(a, layouts).map((o) => o.layout.shape)
        if (panels === 'single' ? !shapes.includes('single') : !shapes.some((s) => s !== 'single')) return false
      }
      if (!term) return true
      return [a.title, a.description, a.code, a.collection_name].join(' ').toLowerCase().includes(term)
    })
    out = [...out]
    if (sort === 'featured') out.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort)
    if (sort === 'newest') out.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
    if (sort === 'price-asc') out.sort((a, b) => price(a) - price(b))
    if (sort === 'price-desc') out.sort((a, b) => (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)))
    if (sort === 'name') out.sort((a, b) => a.title.localeCompare(b.title))
    return out
  }, [artworks, col, q, sort, panels, layouts])

  const active = collections.find((c) => c.slug === col)

  return (
    <>
      <PageHeader compact eyebrow="The Sunview gallery" title="Find the piece for" script="your space" text="Every artwork is printed to order on premium canvas, framed and delivered ready to hang. Choose your layout and size on each piece." />

      <div className="sticky top-16 z-30 border-y border-ink/[0.07] bg-ivory/90 backdrop-blur-xl">
        <div className="container-x flex flex-col gap-2.5 py-2.5 sm:gap-3 sm:py-3 lg:flex-row lg:items-center">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 no-scrollbar lg:flex-1">
            <Chip active={!col} onClick={() => set('c', '')}>
              All <span className="opacity-50">{artworks.length}</span>
            </Chip>
            {collections.map((c) => (
              <Chip key={c.id} active={col === c.slug} onClick={() => set('c', c.slug)}>
                {c.name.replace(' Art', '')} <span className="opacity-50">{c.count}</span>
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <label className="relative col-span-2 sm:flex-1 lg:w-56 lg:flex-none">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone" />
              <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search artworks" className="field !rounded-full !py-2 !pl-10 text-sm" aria-label="Search artworks" />
              {q && (
                <button onClick={() => set('q', '')} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone" aria-label="Clear search">
                  <X className="size-4" />
                </button>
              )}
            </label>
            <label className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone" />
              <select value={panels} onChange={(e) => set('panels', e.target.value === 'all' ? '' : e.target.value)} className="field w-full appearance-none !rounded-full !py-2 !pl-10 !pr-4 text-sm sm:!w-auto" aria-label="Layout">
                {Object.entries(PANEL_FILTERS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? '' : e.target.value)} className="field w-full appearance-none !rounded-full !px-4 !py-2 text-sm sm:!w-auto" aria-label="Sort">
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <section className="container-x pb-12 pt-5 sm:py-16">
        {active && (
          <Reveal className="mb-12 max-w-2xl">
            <h2 className="text-4xl">{active.name}</h2>
            <p className="mt-2 text-taupe">{active.description}</p>
          </Reveal>
        )}
        {loading ? (
          <PageLoader />
        ) : list.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-3xl">No artworks match your search</p>
            <p className="mt-2 text-taupe">Try another word or collection, or ask us for a custom piece.</p>
            <button onClick={() => setParams({}, { replace: true })} className="btn btn-outline mt-6">
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-stone sm:mb-8">
              Showing {list.length} {list.length === 1 ? 'artwork' : 'artworks'}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 xl:grid-cols-4">
              {list.map((a, i) => (
                <Reveal key={a.id} delay={(i % 4) * 0.05} y={18}>
                  <ArtCard art={a} priority={i < 4} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-[0.8rem] transition-all ${active ? 'border-ink bg-ink text-ivory' : 'border-ink/12 text-taupe hover:border-ink/40 hover:text-ink'}`}
    >
      {children}
    </button>
  )
}
