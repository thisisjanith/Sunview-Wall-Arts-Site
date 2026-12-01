import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ChevronDown, Mail, MapPin, Phone, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { sm, telLink, whatsappLink } from '../lib/format'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, Loading, PageTitle, STATUS_STYLE, useApi } from './ui'
import { useAdmin } from './AdminRoot'
import { useMoney, useT, useTimeAgo } from './i18n'
import { WhatsAppIcon } from '../components/BrandIcons'
import type { RequestStatus, SiteRequest } from '../lib/types'

const TYPES = { all: 'All', order: 'Orders', custom: 'Custom requests', contact: 'Messages' } as const
const STATUSES: RequestStatus[] = ['new', 'contacted', 'confirmed', 'completed', 'cancelled']
const TYPE_LABEL = { order: 'Order', custom: 'Custom art', contact: 'Message' } as const
const DETAIL_LABEL: Record<string, string> = { idea: 'Idea', room: 'Room', layout: 'Layout', wallWidth: 'Wall width', wallHeight: 'Wall height', budget: 'Budget', payment: 'Payment' }

function RequestRow({ r, open, onToggle, onChange, onDelete }: { r: SiteRequest; open: boolean; onToggle: () => void; onChange: (r: SiteRequest) => void; onDelete: () => void }) {
  const t = useT()
  const money = useMoney()
  const timeAgo = useTimeAgo()
  const [note, setNote] = useState(r.admin_note)
  useEffect(() => setNote(r.admin_note), [r.admin_note])

  const update = async (change: Partial<SiteRequest>) => {
    try {
      onChange(await api<SiteRequest>(`/admin/requests/${r.id}`, { method: 'PATCH', body: change }))
    } catch (e) {
      toast.error(t((e as Error).message))
    }
  }

  const details = Object.entries(r.details).filter(([, v]) => v && v !== 'Not sure yet')
  // Message to the customer stays in English (the website is in English)
  const waText = `Hi ${r.name.split(' ')[0]}, this is Sunview Wall Arts Gallery about your ${{ order: 'order', custom: 'custom art request', contact: 'message' }[r.type]} ${r.ref}.`

  return (
    <li className={`overflow-hidden rounded-2xl border bg-white transition ${open ? 'border-gold/40 shadow-sm' : 'border-ink/[0.07]'}`}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left">
        <span className={`w-[6.2rem] shrink-0 rounded-full px-2.5 py-1 text-center text-[0.62rem] font-medium uppercase tracking-wider ${STATUS_STYLE[r.status]}`}>{t(r.status)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{r.name}</span>
          <span className="block truncate text-xs text-stone">
            {t(TYPE_LABEL[r.type])} · {r.ref}
            {r.type === 'order' && ` · ${t('{n} items', { n: r.items.reduce((n, i) => n + i.qty, 0) })} · ${money(r.total)}`}
            {r.type !== 'order' && r.message && ` · ${r.message.slice(0, 60)}`}
          </span>
        </span>
        <span className="hidden shrink-0 text-xs text-stone sm:block">{timeAgo(r.created_at)}</span>
        <ChevronDown className={`size-4 shrink-0 text-stone transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="grid gap-6 border-t border-ink/[0.06] p-4 sm:p-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {r.phone && (
                <>
                  <a href={whatsappLink(r.phone, waText)} target="_blank" rel="noreferrer" className="btn btn-sm bg-[#1faa53] text-white hover:bg-[#178a43]">
                    <WhatsAppIcon className="size-4" /> WhatsApp
                  </a>
                  <a href={telLink(r.phone)} className="btn btn-outline btn-sm">
                    <Phone className="size-3.5" /> {t('Call')}
                  </a>
                </>
              )}
              {r.email && (
                <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Sunview ${r.ref}`)}`} className="btn btn-outline btn-sm">
                  <Mail className="size-3.5" /> {t('Email')}
                </a>
              )}
            </div>
            <dl className="grid grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-stone">{t('Received')}</dt>
              <dd>{new Date(r.created_at.replace(' ', 'T') + 'Z').toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
              {r.phone && (
                <>
                  <dt className="text-stone">{t('Phone')}</dt>
                  <dd>{r.phone}</dd>
                </>
              )}
              {r.email && (
                <>
                  <dt className="text-stone">{t('Email')}</dt>
                  <dd className="break-all">{r.email}</dd>
                </>
              )}
              {(r.address || r.city) && (
                <>
                  <dt className="text-stone">{t('Address')}</dt>
                  <dd className="flex gap-1.5">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-gold" />
                    <span className="whitespace-pre-line">{[r.address, r.city].filter(Boolean).join(', ')}</span>
                  </dd>
                </>
              )}
              {details.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-stone">{t(DETAIL_LABEL[k] ?? k)}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {r.message && (
              <div>
                <p className="label">{t('Message')}</p>
                <p className="whitespace-pre-line rounded-xl bg-ivory p-4 text-sm">{r.message}</p>
              </div>
            )}
            {r.items.length > 0 && (
              <div>
                <p className="label">{t('Items')}</p>
                <ul className="divide-y divide-ink/[0.06] rounded-xl border border-ink/[0.07]">
                  {r.items.map((i, k) => (
                    <li key={k} className="flex items-center gap-3 p-3">
                      {i.image && <img src={sm(i.image)} alt="" className="size-12 rounded-md object-cover" />}
                      <div className="min-w-0 flex-1 text-sm">
                        <a href={`/artwork/${i.slug}`} target="_blank" rel="noreferrer" className="font-medium hover:underline">
                          {i.title}
                        </a>{' '}
                        {i.code && <span className="text-xs text-stone">{i.code}</span>}
                        <p className="text-xs text-taupe">
                          {i.layout} · {i.size} · {t('qty {n}', { n: i.qty })}
                        </p>
                      </div>
                      <span className="text-sm">{money(i.price == null ? null : i.price * i.qty)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between p-3 text-sm font-medium">
                    <span>{t('Total')}</span>
                    <span>{money(r.total)}</span>
                  </li>
                </ul>
              </div>
            )}
            {r.image && (
              <div>
                <p className="label">{t("Customer's photo")}</p>
                <a href={r.image} target="_blank" rel="noreferrer">
                  <img src={sm(r.image)} alt="" className="max-h-64 rounded-xl" />
                </a>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <p className="label">{t('Status')}</p>
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => update({ status: s })} className={`rounded-full px-3 py-1.5 text-xs capitalize transition ${r.status === s ? STATUS_STYLE[s] + ' ring-1 ring-current' : 'bg-ink/5 text-taupe hover:bg-ink/10'}`}>
                    {t(s)}
                  </button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="label">{t('Private notes')}</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onBlur={() => note !== r.admin_note && update({ admin_note: note })}
                rows={5}
                className="field text-sm"
                placeholder={t('Delivery date, payment received, design changes… (saved automatically)')}
              />
            </label>
            <button onClick={onDelete} className="flex items-center gap-1.5 text-xs text-stone hover:text-ruby">
              <Trash2 className="size-3.5" /> {t('Delete permanently')}
            </button>
          </div>
        </div>
      )}
    </li>
  )
}

export default function Requests() {
  const t = useT()
  useTitle(`${t('Orders & Enquiries')} · Admin`)
  const { refreshCount } = useAdmin()
  const reqs = useApi<SiteRequest[]>('/admin/requests')
  const [params, setParams] = useSearchParams()
  const [type, setType] = useState<keyof typeof TYPES>('all')
  const [status, setStatus] = useState<RequestStatus | 'open' | 'all'>('all')
  const openId = Number(params.get('open')) || null

  const list = useMemo(
    () =>
      (reqs.data ?? []).filter((r) => {
        if (type !== 'all' && r.type !== type) return false
        if (status === 'open') return r.status !== 'completed' && r.status !== 'cancelled'
        return status === 'all' || r.status === status
      }),
    [reqs.data, type, status],
  )

  const toggle = (id: number) => {
    const next = new URLSearchParams(params)
    if (openId === id) next.delete('open')
    else next.set('open', String(id))
    setParams(next, { replace: true })
  }

  const remove = async (r: SiteRequest) => {
    if (!confirm(t('Delete {ref} from {name}? This cannot be undone.', { ref: r.ref, name: r.name }))) return
    try {
      await api(`/admin/requests/${r.id}`, { method: 'DELETE' })
      reqs.setData((prev) => prev?.filter((x) => x.id !== r.id) ?? null)
      refreshCount()
    } catch (e) {
      toast.error(t((e as Error).message))
    }
  }

  if (reqs.loading && !reqs.data) return <Loading />
  if (reqs.error) return <ErrorBox error={reqs.error} onRetry={reqs.reload} />
  const count = (k: keyof typeof TYPES) => (reqs.data ?? []).filter((r) => (k === 'all' || r.type === k) && r.status === 'new').length

  return (
    <>
      <PageTitle title={t('Orders & Enquiries')} text={t('Everything customers send from the website: cart orders, custom art requests and contact messages.')}>
        <button onClick={reqs.reload} className="btn btn-outline btn-sm">
          {t('Refresh')}
        </button>
      </PageTitle>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 no-scrollbar">
          {(Object.keys(TYPES) as (keyof typeof TYPES)[]).map((k) => (
            <button key={k} onClick={() => setType(k)} className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm transition ${type === k ? 'bg-ink text-ivory' : 'text-taupe hover:text-ink'}`}>
              {t(TYPES[k])}
              {count(k) > 0 && <span className="rounded-full bg-ruby px-1.5 text-[0.62rem] text-white">{count(k)}</span>}
            </button>
          ))}
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="field !w-auto !py-2 text-sm">
          <option value="all">{t('Any status')}</option>
          <option value="open">{t('Open (not completed)')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(s).charAt(0).toUpperCase() + t(s).slice(1)}
            </option>
          ))}
        </select>
      </div>
      {list.length === 0 ? (
        <Card className="py-16 text-center text-sm text-stone">{t('Nothing here yet.')}</Card>
      ) : (
        <ul className="space-y-2">
          {list.map((r) => (
            <RequestRow
              key={r.id}
              r={r}
              open={openId === r.id}
              onToggle={() => toggle(r.id)}
              onChange={(nr) => {
                reqs.setData((prev) => prev?.map((x) => (x.id === nr.id ? nr : x)) ?? null)
                refreshCount()
              }}
              onDelete={() => remove(r)}
            />
          ))}
        </ul>
      )}
    </>
  )
}
