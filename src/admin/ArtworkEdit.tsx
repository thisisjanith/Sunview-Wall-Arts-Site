import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ArrowLeft, Check, ExternalLink, Star, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { sizeLabel } from '../lib/format'
import { useMoney, useT } from './i18n'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, ImageManager, Loading, Toggle, useApi } from './ui'
import { Spinner } from '../components/Loader'
import PanelArt from '../components/PanelArt'
import LayoutIcon from '../components/LayoutIcon'
import { isOffered, startIndex } from '../lib/offers'
import type { ArtOption, Artwork, Collection, Layout, Size } from '../lib/types'

type Draft = Pick<Artwork, 'title' | 'code' | 'collection_id' | 'description' | 'images' | 'layout_id' | 'options' | 'featured' | 'badge' | 'published'>

const EMPTY: Draft = { title: '', code: '', collection_id: null, description: '', images: [], layout_id: null, options: [], featured: false, badge: '', published: true }
const bySize = (a: Size, b: Size) => a.w * a.h - b.w * b.h
const BADGES = ['', 'New', 'Bestseller', 'Signature', 'Limited', 'Sale']

export default function ArtworkEdit() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const t = useT()
  const money = useMoney()
  const cols = useApi<Collection[]>('/admin/collections')
  const lays = useApi<Layout[]>('/admin/layouts')
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(!isNew)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  useTitle(`${isNew ? t('New artwork') : t('Edit artwork')} · Admin`)

  useEffect(() => {
    if (isNew) return
    api<Artwork>(`/admin/artworks/${id}`)
      .then((a) => {
        setDraft({ title: a.title, code: a.code, collection_id: a.collection_id, description: a.description, images: a.images, layout_id: a.layout_id, options: a.options ?? [], featured: a.featured, badge: a.badge, published: a.published })
        setSlug(a.slug)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  // Sensible defaults for a new piece
  useEffect(() => {
    if (!isNew) return
    setDraft((d) => ({ ...d, collection_id: d.collection_id ?? cols.data?.[0]?.id ?? null }))
  }, [isNew, cols.data])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  /** Tick / untick sizes of one layout. The layout shown first follows the ticked layouts. */
  const setSizes = (layout: Layout, sizes: Size[]) =>
    setDraft((d) => {
      const others = d.options.filter((o) => o.layout !== layout.id)
      const mine: ArtOption[] = sizes.length ? [{ layout: layout.id, sizes: [...sizes].sort(bySize).map((s) => [s.w, s.h] as [number, number]) }] : []
      // keep the layouts in the same order as on the Sizes & Prices page
      const order = (id: number) => lays.data?.findIndex((l) => l.id === id) ?? 0
      const options = [...others, ...mine].sort((a, b) => order(a.layout) - order(b.layout))
      const layout_id = options.some((o) => o.layout === d.layout_id) ? d.layout_id : (options[0]?.layout ?? d.layout_id)
      return { ...d, options, layout_id }
    })
  const chosen = (l: Layout) => l.sizes.filter((s) => isOffered(draft.options, l.id, s))
  const toggleSize = (l: Layout, s: Size) => {
    const now = chosen(l)
    setSizes(l, now.includes(s) ? now.filter((x) => x !== s) : [...now, s])
  }
  const toggleLayout = (l: Layout) => setSizes(l, chosen(l).length ? [] : l.sizes)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return toast.error(t('Please give the artwork a title.'))
    if (!draft.images.length) return toast.error(t('Please upload at least one image.'))
    if (isNew && !draft.options.length) return toast.error(t('Please tick the sizes this artwork is sold in.'))
    setSaving(true)
    try {
      if (isNew) {
        await api<Artwork>('/admin/artworks', { body: draft })
        toast.success(t('Artwork added to your gallery'))
      } else {
        await api<Artwork>(`/admin/artworks/${id}`, { method: 'PATCH', body: draft })
        toast.success(t('Changes saved'))
      }
      navigate('/admin/artworks')
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!confirm(t('Delete "{title}"? This cannot be undone.', { title: draft.title }))) return
    try {
      await api(`/admin/artworks/${id}`, { method: 'DELETE' })
      toast.success(t('Artwork deleted'))
      navigate('/admin/artworks')
    } catch (err) {
      toast.error(t((err as Error).message))
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorBox error={error} />
  const layout = lays.data?.find((l) => l.id === draft.layout_id)
  const ticked = layout ? chosen(layout).sort(bySize) : []
  const pool = ticked.length ? ticked : layout ? [...layout.sizes].sort(bySize) : []
  const size = pool[startIndex(pool)]

  return (
    <form onSubmit={save}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/admin/artworks" className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-stone hover:text-ink">
            <ArrowLeft className="size-3.5" /> {t('All artworks')}
          </Link>
          <h1 className="mt-2 text-4xl sm:text-5xl">{isNew ? t('Add a new artwork') : draft.title || t('Edit artwork')}</h1>
        </div>
        <div className="flex gap-2">
          {!isNew && slug && draft.published && (
            <a href={`/artwork/${slug}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
              <ExternalLink className="size-4" /> {t('View')}
            </a>
          )}
          <button disabled={saving} className="btn btn-gold btn-sm">
            {saving && <Spinner className="size-4" />} {isNew ? t('Publish artwork') : t('Save changes')}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-2xl">{t('Images')}</h2>
            <p className="mb-4 mt-1 text-sm text-taupe">{t('Upload the artwork itself first (a straight, cropped photo or the design file). Add room photos and close-ups after it.')}</p>
            <ImageManager images={draft.images} onChange={(v) => set('images', v)} />
          </Card>

          <Card className="space-y-5">
            <h2 className="text-2xl">{t('Details')}</h2>
            <label className="block">
              <span className="label">{t('Title *')}</span>
              <input value={draft.title} onChange={(e) => set('title', e.target.value)} className="field" placeholder={t('e.g. Golden Lotus Serenity')} required />
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="label">{t('Collection')}</span>
                <select value={draft.collection_id ?? ''} onChange={(e) => set('collection_id', e.target.value ? Number(e.target.value) : null)} className="field">
                  <option value="">{t('No collection')}</option>
                  {cols.data?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label">{t('Product code')}</span>
                <input value={draft.code} onChange={(e) => set('code', e.target.value)} className="field" placeholder={t('e.g. SV-082')} />
              </label>
            </div>
            <label className="block">
              <span className="label">{t('Description')}</span>
              <textarea value={draft.description} onChange={(e) => set('description', e.target.value)} rows={4} className="field" placeholder={t('A sentence or two about the artwork: colours, mood, the room it suits…')} />
            </label>
          </Card>

          <Card>
            <h2 className="text-2xl">{t('Layouts & sizes')}</h2>
            <p className="mb-4 mt-1 text-sm text-taupe">{t("Tick the sizes printed on this artwork's poster. Customers only see the sizes you tick. The starred layout is shown first.")}</p>
            {!isNew && !draft.options.length && <p className="mb-4 rounded-xl bg-gold/10 px-4 py-3 text-sm text-gold-deep">{t('Nothing ticked yet, so every layout and size is offered.')}</p>}
            <div className="space-y-3">
              {lays.data?.map((l) => {
                const picked = chosen(l)
                const on = picked.length > 0
                const first = draft.layout_id === l.id
                return (
                  <div key={l.id} className={`rounded-xl border p-3 transition ${on ? 'border-gold/60 bg-gold/[0.06]' : 'border-ink/10'}`}>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => toggleLayout(l)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-pressed={on}>
                        <span className={`grid size-5 shrink-0 place-items-center rounded-md border ${on ? 'border-gold bg-gold text-white' : 'border-ink/25'}`}>{on && <Check className="size-3.5" strokeWidth={3} />}</span>
                        <LayoutIcon layout={l} className={`h-7 w-10 shrink-0 ${on ? 'text-gold-deep' : 'text-stone'}`} />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium leading-snug text-ink">{l.name}</span>
                          {!l.active && <span className="block text-[0.7rem] text-stone">{t('Hidden on the website')}</span>}
                        </span>
                      </button>
                      {on && (
                        <button
                          type="button"
                          onClick={() => set('layout_id', l.id)}
                          title={t('Show this layout first')}
                          aria-label={t('Show this layout first')}
                          className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[0.7rem] transition ${first ? 'bg-gold text-white' : 'text-stone hover:bg-ink/5'}`}
                        >
                          <Star className="size-3.5" fill={first ? 'currentColor' : 'none'} />
                          <span className="hidden sm:inline">{first ? t('Shown first') : t('Show first')}</span>
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 sm:pl-8">
                      {[...l.sizes].sort(bySize).map((sz) => {
                        const active = picked.includes(sz)
                        return (
                          <button
                            type="button"
                            key={`${sz.w}x${sz.h}`}
                            onClick={() => toggleSize(l, sz)}
                            aria-pressed={active}
                            className={`rounded-full border px-3 py-1.5 text-xs transition ${active ? 'border-ink bg-ink text-ivory' : 'border-ink/15 text-taupe hover:border-ink/40'}`}
                          >
                            {sizeLabel(l, sz)}
                            <span className={active ? 'text-gold-light' : 'text-stone'}> · {sz.price == null ? t('On request') : money(sz.price)}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
            {!lays.data?.length && (
              <p className="text-sm text-stone">
                {t('No layouts yet.')}{' '}
                <Link to="/admin/sizes" className="underline">
                  {t('Add sizes & prices')}
                </Link>{' '}
                {t('first.')}
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Card className="space-y-5">
            <h2 className="text-2xl">{t('Visibility')}</h2>
            <Toggle checked={draft.published} onChange={(v) => set('published', v)} label={t('Show on website')} hint={t('Turn off to hide it without deleting.')} />
            <Toggle checked={draft.featured} onChange={(v) => set('featured', v)} label={t('Feature on home page')} hint={t('Shown in the Signature pieces section.')} />
            <label className="block">
              <span className="label">{t('Badge')}</span>
              <select value={draft.badge} onChange={(e) => set('badge', e.target.value)} className="field">
                {BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b ? t(b) : t('None')}
                  </option>
                ))}
                {!BADGES.includes(draft.badge) && <option value={draft.badge}>{draft.badge}</option>}
              </select>
            </label>
          </Card>

          {draft.images[0] && layout && size && (
            <Card>
              <h2 className="text-2xl">{t('Preview')}</h2>
              <p className="mt-1 text-xs text-stone">
                {layout.name} · {sizeLabel(layout, size)}
              </p>
              <div className="wall mt-4 grid place-items-center rounded-xl p-6">
                <div className="w-full max-w-[85%]">
                  <PanelArt image={draft.images[0]} layout={layout} size={size} />
                </div>
              </div>
            </Card>
          )}

          {!isNew && (
            <button type="button" onClick={remove} className="flex w-full items-center justify-center gap-2 rounded-xl border border-ruby/20 py-3 text-sm text-ruby transition hover:bg-ruby/5">
              <Trash2 className="size-4" /> {t('Delete this artwork')}
            </button>
          )}
        </div>
      </div>

      {/* Phones: save button always within reach */}
      <div className="h-20 lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-[#f5f1ea]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <button disabled={saving} className="btn btn-gold w-full">
          {saving && <Spinner className="size-4" />} {isNew ? t('Publish artwork') : t('Save changes')}
        </button>
      </div>
    </form>
  )
}
