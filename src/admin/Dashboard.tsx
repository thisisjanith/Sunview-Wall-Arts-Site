import { Link } from 'react-router'
import { ArrowRight, CheckCircle2, Circle, Images, Inbox, Library, Plus, ShoppingBag } from 'lucide-react'
import { Card, ErrorBox, Loading, PageTitle, STATUS_STYLE, useApi } from './ui'
import { useAdmin } from './AdminRoot'
import { useMoney, useT, useTimeAgo } from './i18n'
import { useTitle } from '../hooks/useTitle'
import type { SiteRequest, Settings } from '../lib/types'

interface Stats {
  artworks: number
  drafts: number
  collections: number
  newRequests: number
  orders: number
  recent: SiteRequest[]
}

export const TYPE_LABEL = { order: 'Order', custom: 'Custom request', contact: 'Message' } as const

export default function Dashboard() {
  const t = useT()
  const money = useMoney()
  const timeAgo = useTimeAgo()
  useTitle(t('Admin'))
  const { admin } = useAdmin()
  const stats = useApi<Stats>('/admin/stats')
  const settings = useApi<Settings>('/admin/settings')

  if (stats.loading && !stats.data) return <Loading />
  if (stats.error) return <ErrorBox error={stats.error} onRetry={stats.reload} />
  const s = stats.data!
  const st = settings.data

  const checklist = [
    { done: !admin.mustChange, label: 'Set your own admin password', to: '/admin/settings#account' },
    { done: Boolean(st?.whatsapp), label: 'Add your WhatsApp number (enables order buttons)', to: '/admin/settings' },
    { done: Boolean(st?.phone || st?.email), label: 'Add a phone number or email', to: '/admin/settings' },
    { done: Boolean(st?.facebook || st?.instagram), label: 'Link your Facebook or Instagram page', to: '/admin/settings' },
  ]
  const pending = checklist.filter((c) => !c.done)

  const tiles = [
    { label: 'New enquiries', value: s.newRequests, Icon: Inbox, to: '/admin/requests', accent: s.newRequests > 0 },
    { label: 'Orders received', value: s.orders, Icon: ShoppingBag, to: '/admin/requests' },
    { label: 'Live artworks', value: s.artworks, sub: s.drafts ? t('{n} hidden', { n: s.drafts }) : undefined, Icon: Images, to: '/admin/artworks' },
    { label: 'Collections', value: s.collections, Icon: Library, to: '/admin/collections' },
  ]

  return (
    <>
      <PageTitle title={t('Welcome back')} text={t("Here's what's happening at Sunview today.")}>
        <Link to="/admin/artworks/new" className="btn btn-gold btn-sm">
          <Plus className="size-4" /> {t('Add artwork')}
        </Link>
      </PageTitle>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ label, value, sub, Icon, to, accent }) => (
          <Link key={label} to={to} className="group">
            <Card className={`h-full transition group-hover:border-gold/40 ${accent ? '!border-ruby/30 !bg-ruby/[0.03]' : ''}`}>
              <Icon className={`size-5 ${accent ? 'text-ruby' : 'text-gold'}`} strokeWidth={1.6} />
              <p className="mt-4 font-display text-5xl leading-none">{value}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.14em] text-taupe">{t(label)}</p>
              {sub && <p className="text-xs text-stone">{sub}</p>}
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">{t('Latest enquiries')}</h2>
            <Link to="/admin/requests" className="flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-gold-deep">
              {t('View all')} <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {s.recent.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone">{t("No orders or messages yet. They'll appear here as soon as customers reach out.")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/[0.06]">
              {s.recent.map((r) => (
                <li key={r.id}>
                  <Link to={`/admin/requests?open=${r.id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                    <span className={`rounded-full px-2.5 py-1 text-[0.62rem] font-medium uppercase tracking-wider ${STATUS_STYLE[r.status]}`}>{t(r.status)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{r.name}</span>
                      <span className="block truncate text-xs text-stone">
                        {t(TYPE_LABEL[r.type])} · {r.ref}
                        {r.type === 'order' && ` · ${money(r.total)}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-stone">{timeAgo(r.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          {pending.length > 0 && (
            <Card>
              <h2 className="text-2xl">{t('Finish setting up')}</h2>
              <ul className="mt-4 space-y-2.5">
                {checklist.map((c) => (
                  <li key={c.label}>
                    <Link to={c.to} className={`flex items-start gap-2.5 text-sm ${c.done ? 'text-stone line-through' : 'hover:text-gold-deep'}`}>
                      {c.done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <Circle className="mt-0.5 size-4 shrink-0 text-gold" />}
                      {t(c.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card>
            <h2 className="text-2xl">{t('Quick actions')}</h2>
            <div className="mt-4 grid gap-2">
              {[
                ['/admin/artworks/new', 'Add a new artwork'],
                ['/admin/sizes', 'Update sizes & prices'],
                ['/admin/collections', 'Edit collections'],
                ['/admin/settings', 'Edit contact details'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="flex items-center justify-between rounded-xl border border-ink/[0.07] px-4 py-3 text-sm transition hover:border-gold hover:bg-gold/5">
                  {t(label)} <ArrowRight className="size-4 shrink-0 text-gold" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
