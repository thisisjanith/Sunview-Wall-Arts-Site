import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { sm } from '../lib/format'
import { artFromPrice } from '../lib/offers'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, Loading, PageTitle, useApi } from './ui'
import { useMoney, useT } from './i18n'
import type { Artwork, Collection, Layout } from '../lib/types'

export default function Artworks() {
  const t = useT()
  const money = useMoney()
  useTitle(`${t('Artworks')} · Admin`)
  const arts = useApi<Artwork[]>('/admin/artworks')
  const cols = useApi<Collection[]>('/admin/collections')
  const lays = useApi<Layout[]>('/admin/layouts')
  const [q, setQ] = useState('')
  const [col, setCol] = useState('')
  const [status, setStatus] = useState<'all' | 'live' | 'hidden' | 'featured'>('all')

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (arts.data ?? []).filter((a) => {
      if (col && String(a.collection_id ?? 'none') !== col) return false
      if (status === 'live' && !a.published) return false
      if (status === 'hidden' && a.published) return false
      if (status === 'featured' && !a.featured) return false
      return !term || `${a.title} ${a.code}`.toLowerCase().includes(term)
    })
  }, [arts.data, q, col, status])

  const patch = async (a: Artwork, change: Partial<Artwork>) => {
    arts.setData((prev) => prev?.map((x) => (x.id === a.id ? { ...x, ...change } : x)) ?? null)
    try {
      await api(`/admin/artworks/${a.id}`, { method: 'PATCH', body: change })
    } catch (e) {
      toast.error(t((e as Error).message))
      arts.reload()
    }
  }

  const remove = async (a: Artwork) => {
    if (!confirm(t('Delete "{title}"? This cannot be undone.', { title: a.title }))) return
    try {
      await api(`/admin/artworks/${a.id}`, { method: 'DELETE' })
      arts.setData((prev) => prev?.filter((x) => x.id !== a.id) ?? null)
      toast.success(t('Artwork deleted'))
    } catch (e) {
      toast.error(t((e as Error).message))
    }
  }

  if (arts.loading && !arts.data) return <Loading />
  if (arts.error) return <ErrorBox error={arts.error} onRetry={arts.reload} />
  const layoutOf = (id: number | null) => lays.data?.find((l) => l.id === id)

  return (
    <>
      <PageTitle title={t('Artworks')} text={t('{n} artworks · new pieces appear at the top of the gallery', { n: arts.data?.length ?? 0 })}>
        <Link to="/admin/artworks/new" className="btn btn-gold btn-sm">
          <Plus className="size-4" /> {t('Add artwork')}
        </Link>
      </PageTitle>

      <Card className="mb-4 !p-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search by title or code')} className="field !py-2 !pl-10 text-sm" />
          </label>
          <select value={col} onChange={(e) => setCol(e.target.value)} className="field !w-auto !py-2 text-sm">
            <option value="">{t('All collections')}</option>
            {cols.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="none">{t('No collection')}</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="field !w-auto !py-2 text-sm">
            <option value="all">{t('All statuses')}</option>
            <option value="live">{t('Live on website')}</option>
            <option value="hidden">{t('Hidden')}</option>
            <option value="featured">{t('Featured')}</option>
          </select>
        </div>
      </Card>

      {list.length === 0 ? (
        <Card className="py-16 text-center text-sm text-stone">{t('No artworks match.')}</Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink/[0.07] bg-white">
          <ul className="divide-y divide-ink/[0.06]">
            {list.map((a) => {
              const layout = layoutOf(a.layout_id)
              return (
                <li key={a.id} className={`flex items-center gap-3 p-3 sm:gap-4 sm:px-4 ${a.published ? '' : 'bg-ink/[0.02]'}`}>
                  <Link to={`/admin/artworks/${a.id}`} className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-cream sm:size-[4.5rem]">
                    {a.images[0] ? <img src={sm(a.images[0])} alt="" className={`size-full object-cover ${a.published ? '' : 'opacity-50 grayscale'}`} loading="lazy" /> : <span className="text-[0.6rem] text-stone">{t('No image')}</span>}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/artworks/${a.id}`} className="line-clamp-2 block font-display text-lg leading-tight hover:text-gold-deep sm:truncate sm:text-xl">
                      {a.title}
                    </Link>
                    <p className="truncate text-xs text-stone">{[a.code, a.collection_name ?? t('No collection'), layout?.name].filter(Boolean).join(' · ')}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {!a.published && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-taupe">{t('Hidden')}</span>}
                      {a.featured && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-gold-deep">{t('Featured')}</span>}
                      {a.badge && <span className="rounded-full bg-ruby/10 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-ruby">{t(a.badge)}</span>}
                      <span className="text-xs text-taupe sm:hidden">{money(artFromPrice(a, lays.data ?? []))}</span>
                    </div>
                  </div>
                  <span className="hidden w-32 text-right text-sm text-taupe sm:block">{t('from {price}', { price: money(artFromPrice(a, lays.data ?? [])) })}</span>
                  <div className="flex shrink-0 gap-0.5">
                    <Action label={a.featured ? t('Remove from featured') : t('Feature on home page')} onClick={() => patch(a, { featured: !a.featured })} active={a.featured}>
                      <Star className="size-4" fill={a.featured ? 'currentColor' : 'none'} />
                    </Action>
                    <Action label={a.published ? t('Hide from website') : t('Show on website')} onClick={() => patch(a, { published: !a.published })}>
                      {a.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </Action>
                    <Link to={`/admin/artworks/${a.id}`} className="hidden size-9 place-items-center rounded-full text-taupe hover:bg-ink/5 hover:text-ink sm:grid" title={t('Edit')}>
                      <Pencil className="size-4" />
                    </Link>
                    <Action label={t('Delete')} onClick={() => remove(a)} danger>
                      <Trash2 className="size-4" />
                    </Action>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </>
  )
}

function Action({ children, label, onClick, active, danger }: { children: React.ReactNode; label: string; onClick: () => void; active?: boolean; danger?: boolean }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className={`grid size-9 place-items-center rounded-full transition hover:bg-ink/5 ${active ? 'text-gold' : danger ? 'text-taupe hover:text-ruby' : 'text-taupe hover:text-ink'} ${danger ? 'hidden sm:grid' : ''}`}>
      {children}
    </button>
  )
}
