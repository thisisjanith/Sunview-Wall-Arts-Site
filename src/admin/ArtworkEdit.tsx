import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ArrowLeft, ExternalLink, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { fromPrice, sizeLabel } from '../lib/format'
import { useMoney, useT } from './i18n'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, ImageManager, Loading, Toggle, useApi } from './ui'
import { Spinner } from '../components/Loader'
import PanelArt from '../components/PanelArt'
import LayoutIcon from '../components/LayoutIcon'
import type { Artwork, Collection, Layout } from '../lib/types'

type Draft = Pick<Artwork, 'title' | 'code' | 'collection_id' | 'description' | 'images' | 'layout_id' | 'featured' | 'badge' | 'published'>

const EMPTY: Draft = { title: '', code: '', collection_id: null, description: '', images: [], layout_id: null, featured: false, badge: '', published: true }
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
        setDraft({ title: a.title, code: a.code, collection_id: a.collection_id, description: a.description, images: a.images, layout_id: a.layout_id, featured: a.featured, badge: a.badge, published: a.published })
        setSlug(a.slug)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  // Sensible defaults for a new piece
  useEffect(() => {
    if (!isNew) return
    setDraft((d) => ({
      ...d,
      collection_id: d.collection_id ?? cols.data?.[0]?.id ?? null,
      layout_id: d.layout_id ?? lays.data?.[0]?.id ?? null,
    }))
  }, [isNew, cols.data, lays.data])

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return toast.error(t('Please give the artwork a title.'))
    if (!draft.images.length) return toast.error(t('Please upload at least one image.'))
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
  const size = layout?.sizes[Math.min(1, layout.sizes.length - 1)]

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
            <h2 className="text-2xl">{t('Recommended layout')}</h2>
            <p className="mb-4 mt-1 text-sm text-taupe">{t('This is selected first on the artwork page and sets the "from" price. Customers can still choose any other layout.')}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {lays.data?.map((l) => (
                <button
                  type="button"
                  key={l.id}
                  onClick={() => set('layout_id', l.id)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${l.id === draft.layout_id ? 'border-gold bg-gold/10 text-gold-deep' : 'border-ink/10 text-stone hover:border-ink/30'}`}
                >
                  <LayoutIcon layout={l} className="h-7 w-10 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium leading-snug text-ink">{l.name}</span>
                    <span className="block text-[0.7rem]">{t('from {price}', { price: money(fromPrice(l)) })}</span>
                  </span>
                </button>
              ))}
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
