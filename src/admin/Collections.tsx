import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { sm } from '../lib/format'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, ImageManager, Loading, Modal, PageTitle, useApi } from './ui'
import { Spinner } from '../components/Loader'
import type { Collection } from '../lib/types'
import { useT } from './i18n'

type Draft = Pick<Collection, 'name' | 'tagline' | 'description' | 'styles' | 'cover'> & { id?: number }
const EMPTY: Draft = { name: '', tagline: '', description: '', styles: [], cover: '' }

function Editor({ initial, onClose, onSaved }: { initial: Draft; onClose: () => void; onSaved: () => void }) {
  const t = useT()
  const [d, setD] = useState(initial)
  const [stylesText, setStylesText] = useState(initial.styles.join('\n'))
  const [busy, setBusy] = useState(false)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const body = { ...d, styles: stylesText.split('\n').map((s) => s.trim()).filter(Boolean) }
    try {
      if (d.id) await api(`/admin/collections/${d.id}`, { method: 'PATCH', body })
      else await api('/admin/collections', { body })
      toast.success(d.id ? t('Collection saved') : t('Collection created'))
      onSaved()
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={d.id ? t('Edit collection') : t('New collection')} onClose={onClose} wide>
      <form onSubmit={save} className="grid gap-6 md:grid-cols-[1fr_0.8fr]">
        <div className="space-y-4">
          <label className="block">
            <span className="label">{t('Name *')}</span>
            <input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className="field" required placeholder={t('e.g. Floral Art')} />
          </label>
          <label className="block">
            <span className="label">{t('Tagline')}</span>
            <input value={d.tagline} onChange={(e) => setD({ ...d, tagline: e.target.value })} className="field" placeholder={t('e.g. Blooms that never fade')} />
          </label>
          <label className="block">
            <span className="label">{t('Description')}</span>
            <textarea value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} rows={4} className="field" />
          </label>
          <label className="block">
            <span className="label">{t('Styles in this collection (one per line)')}</span>
            <textarea value={stylesText} onChange={(e) => setStylesText(e.target.value)} rows={5} className="field" placeholder={'Lotus & Lily Art\nSunflower Art'} />
          </label>
        </div>
        <div>
          <span className="label">{t('Cover image')}</span>
          <ImageManager single images={d.cover ? [d.cover] : []} onChange={(urls) => setD({ ...d, cover: urls[0] ?? '' })} />
          <button disabled={busy} className="btn btn-gold mt-6 w-full">
            {busy && <Spinner className="size-4" />} {t('Save collection')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Collections() {
  const t = useT()
  useTitle(`${t('Collections')} · Admin`)
  const cols = useApi<Collection[]>('/admin/collections')
  const [editing, setEditing] = useState<Draft | null>(null)

  const remove = async (c: Collection) => {
    const msg = c.count ? t('Delete "{name}"? Its {n} artworks will stay on the website but without a collection.', { name: c.name, n: c.count }) : t('Delete "{name}"?', { name: c.name })
    if (!confirm(msg)) return
    try {
      await api(`/admin/collections/${c.id}`, { method: 'DELETE' })
      toast.success(t('Collection deleted'))
      cols.reload()
    } catch (e) {
      toast.error(t((e as Error).message))
    }
  }

  const move = async (i: number, dir: -1 | 1) => {
    const list = [...(cols.data ?? [])]
    const j = i + dir
    if (j < 0 || j >= list.length) return
    ;[list[i], list[j]] = [list[j], list[i]]
    cols.setData(list)
    try {
      await Promise.all(list.map((c, k) => api(`/admin/collections/${c.id}`, { method: 'PATCH', body: { sort: k } })))
    } catch (e) {
      toast.error(t((e as Error).message))
      cols.reload()
    }
  }

  if (cols.loading && !cols.data) return <Loading />
  if (cols.error) return <ErrorBox error={cols.error} onRetry={cols.reload} />

  return (
    <>
      <PageTitle title={t('Collections')} text={t('Group your artworks. The order here is the order on the website.')}>
        <button onClick={() => setEditing({ ...EMPTY })} className="btn btn-gold btn-sm">
          <Plus className="size-4" /> {t('New collection')}
        </button>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {cols.data?.map((c, i) => (
          <Card key={c.id} className="flex gap-4 !p-4">
            <div className="size-28 shrink-0 overflow-hidden rounded-xl bg-cream">{c.cover && <img src={sm(c.cover)} alt="" className="size-full object-cover" />}</div>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate font-display text-2xl leading-tight">{c.name}</p>
              <p className="truncate text-sm text-taupe">{c.tagline}</p>
              <p className="mt-1 text-xs text-stone">{t('{n} artworks', { n: c.count ?? 0 })}</p>
              <div className="mt-auto flex items-center gap-0.5 pt-2">
                <IconBtn label={t('Edit')} onClick={() => setEditing({ ...c })}>
                  <Pencil className="size-4" />
                </IconBtn>
                <IconBtn label={t('Move up')} onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp className="size-4" />
                </IconBtn>
                <IconBtn label={t('Move down')} onClick={() => move(i, 1)} disabled={i === (cols.data?.length ?? 0) - 1}>
                  <ArrowDown className="size-4" />
                </IconBtn>
                <a href={`/collections/${c.slug}`} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-full text-taupe hover:bg-ink/5" title={t('View on website')}>
                  <ExternalLink className="size-4" />
                </a>
                <IconBtn label={t('Delete')} onClick={() => remove(c)} danger>
                  <Trash2 className="size-4" />
                </IconBtn>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {editing && (
        <Editor
          initial={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            cols.reload()
          }}
        />
      )}
    </>
  )
}

function IconBtn({ children, label, onClick, disabled, danger }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} title={label} aria-label={label} className={`grid size-9 place-items-center rounded-full text-taupe transition hover:bg-ink/5 disabled:opacity-25 ${danger ? 'ml-auto hover:text-ruby' : 'hover:text-ink'}`}>
      {children}
    </button>
  )
}
