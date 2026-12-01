import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { api } from '../lib/api'
import { cm, money } from '../lib/format'
import { SHAPE_LABEL } from '../lib/layouts'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, Loading, Modal, PageTitle, Toggle, useApi } from './ui'
import { useT } from './i18n'
import { Spinner } from '../components/Loader'
import LayoutIcon from '../components/LayoutIcon'
import type { Layout, Shape } from '../lib/types'

type SizeRow = { w: string; h: string; price: string }
type Draft = { id?: number; name: string; shape: Shape; measure: 'overall' | 'panel'; active: boolean; sizes: SizeRow[] }

const toDraft = (l?: Layout): Draft =>
  l
    ? { id: l.id, name: l.name, shape: l.shape, measure: l.measure, active: l.active, sizes: l.sizes.map((s) => ({ w: String(s.w), h: String(s.h), price: s.price == null ? '' : String(s.price) })) }
    : { name: '', shape: 'single', measure: 'overall', active: true, sizes: [{ w: '24', h: '36', price: '' }] }

function Editor({ initial, onClose, onSaved }: { initial: Draft; onClose: () => void; onSaved: () => void }) {
  const t = useT()
  const [d, setD] = useState(initial)
  const [busy, setBusy] = useState(false)
  const setRow = (i: number, k: keyof SizeRow, v: string) => setD({ ...d, sizes: d.sizes.map((r, j) => (j === i ? { ...r, [k]: v } : r)) })

  const preview: Layout = {
    id: 0,
    slug: '',
    name: d.name,
    shape: d.shape,
    measure: d.measure,
    active: d.active,
    sort: 0,
    sizes: d.sizes.map((s) => ({ w: Number(s.w) || 1, h: Number(s.h) || 1, price: null })),
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const sizes = d.sizes.filter((s) => Number(s.w) > 0 && Number(s.h) > 0).map((s) => ({ w: Number(s.w), h: Number(s.h), price: s.price.trim() === '' ? null : Number(s.price.replace(/[^\d.]/g, '')) }))
    if (!sizes.length) return toast.error(t('Add at least one size with a width and height.'))
    setBusy(true)
    try {
      const body = { name: d.name, shape: d.shape, measure: d.measure, active: d.active, sizes }
      if (d.id) await api(`/admin/layouts/${d.id}`, { method: 'PATCH', body })
      else await api('/admin/layouts', { body })
      toast.success(t('Prices saved'))
      onSaved()
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={d.id ? t('Edit layout & prices') : t('New layout')} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="label">{t('Name *')}</span>
            <input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} required className="field" placeholder={t('e.g. Three Panels · Classic')} />
          </label>
          <div className="wall grid h-[4.6rem] w-32 place-items-center self-end rounded-xl text-gold-deep">
            <LayoutIcon layout={preview} className="h-12 w-24" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="label">{t('Panel arrangement')}</span>
            <select value={d.shape} onChange={(e) => setD({ ...d, shape: e.target.value as Shape })} className="field">
              {Object.entries(SHAPE_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(v)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label">{t('Sizes are measured as')}</span>
            <select value={d.measure} onChange={(e) => setD({ ...d, measure: e.target.value as Draft['measure'] })} className="field" disabled={d.shape === 'single'}>
              <option value="overall">{t('Overall size of the whole set')}</option>
              <option value="panel">{t('Size of each panel')}</option>
            </select>
          </label>
        </div>

        <div>
          <span className="label">{t('Sizes & prices')}</span>
          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_1fr_1.4fr_2.25rem] gap-2 px-1 text-[0.68rem] uppercase tracking-wider text-stone">
              <span>{t('Width (in)')}</span>
              <span>{t('Height (in)')}</span>
              <span>{t('Price (Rs)')}</span>
              <span />
            </div>
            {d.sizes.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1.4fr_2.25rem] items-center gap-2">
                <input value={r.w} onChange={(e) => setRow(i, 'w', e.target.value)} inputMode="decimal" className="field !py-2" aria-label={t('Width (in)')} />
                <input value={r.h} onChange={(e) => setRow(i, 'h', e.target.value)} inputMode="decimal" className="field !py-2" aria-label={t('Height (in)')} />
                <input value={r.price} onChange={(e) => setRow(i, 'price', e.target.value)} inputMode="numeric" className="field !py-2" placeholder={t('On request')} aria-label={t('Price (Rs)')} />
                <button type="button" onClick={() => setD({ ...d, sizes: d.sizes.filter((_, j) => j !== i) })} className="grid size-9 place-items-center rounded-full text-stone hover:bg-ruby/10 hover:text-ruby" aria-label={t('Remove size')}>
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setD({ ...d, sizes: [...d.sizes, { w: '', h: '', price: '' }] })} className="mt-3 flex items-center gap-1.5 text-sm text-gold-deep hover:underline">
            <Plus className="size-4" /> {t('Add a size')}
          </button>
          <p className="mt-2 text-xs text-stone">{t('Leave the price empty to show "Price on request".')}</p>
        </div>

        <Toggle checked={d.active} onChange={(v) => setD({ ...d, active: v })} label={t('Offer this layout on the website')} />
        <button disabled={busy} className="btn btn-gold w-full">
          {busy && <Spinner className="size-4" />} {t('Save')}
        </button>
      </form>
    </Modal>
  )
}

export default function Layouts() {
  const t = useT()
  useTitle(`${t('Sizes & Prices')} · Admin`)
  const lays = useApi<Layout[]>('/admin/layouts')
  const [editing, setEditing] = useState<Draft | null>(null)

  const remove = async (l: Layout) => {
    if (!confirm(t('Delete the "{name}" layout? Artworks using it as their recommended layout will fall back to the first layout.', { name: l.name }))) return
    try {
      await api(`/admin/layouts/${l.id}`, { method: 'DELETE' })
      toast.success(t('Layout deleted'))
      lays.reload()
    } catch (e) {
      toast.error(t((e as Error).message))
    }
  }

  if (lays.loading && !lays.data) return <Loading />
  if (lays.error) return <ErrorBox error={lays.error} onRetry={lays.reload} />

  return (
    <>
      <PageTitle title={t('Sizes & Prices')} text={t('Panel layouts customers can choose for any artwork. Prices update on the website instantly.')}>
        <button onClick={() => setEditing(toDraft())} className="btn btn-gold btn-sm">
          <Plus className="size-4" /> {t('New layout')}
        </button>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lays.data?.map((l) => (
          <Card key={l.id} className={`flex flex-col !p-5 ${l.active ? '' : 'opacity-60'}`}>
            <div className="flex items-start gap-4">
              <div className="wall grid h-14 w-20 shrink-0 place-items-center rounded-lg text-gold-deep">
                <LayoutIcon layout={l} className="h-9 w-14" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl leading-tight">{l.name}</p>
                <p className="text-xs text-stone">
                  {l.measure === 'panel' ? t('Per panel') : t('Overall size')}
                  {!l.active && ` · ${t('hidden')}`}
                </p>
              </div>
            </div>
            <table className="mt-4 w-full text-sm">
              <tbody>
                {l.sizes.map((s, i) => (
                  <tr key={i} className="border-t border-ink/[0.06]">
                    <td className="py-1.5">
                      {s.w} × {s.h} in <span className="text-xs text-stone">({cm(s.w)} × {cm(s.h)} cm)</span>
                    </td>
                    <td className="py-1.5 text-right font-medium">{s.price == null ? <span className="font-normal text-stone">{t('On request')}</span> : money(s.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-auto flex gap-2 pt-4">
              <button onClick={() => setEditing(toDraft(l))} className="btn btn-outline btn-sm flex-1">
                <Pencil className="size-3.5" /> {t('Edit prices')}
              </button>
              <button onClick={() => remove(l)} className="grid size-[2.4rem] place-items-center rounded-full border border-ink/10 text-taupe hover:border-ruby/40 hover:text-ruby" aria-label={t('Delete layout')} title={t('Delete layout')}>
                <Trash2 className="size-4" />
              </button>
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
            lays.reload()
          }}
        />
      )}
    </>
  )
}
