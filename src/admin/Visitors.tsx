import { useEffect, useState } from 'react'
import { Eye, Globe2, Laptop, Link2, RefreshCw, Smartphone, Tablet, Users } from 'lucide-react'
import { Card, ErrorBox, Loading, PageTitle, useApi } from './ui'
import { useI18n, useT } from './i18n'
import { useTitle } from '../hooks/useTitle'
import { api } from '../lib/api'

interface Row {
  name: string
  title?: string | null
  visitors: number
  views: number
}
interface Stats {
  days: number
  today: { visitors: number; views: number }
  week: number
  total: { visitors: number; views: number }
  daily: { day: string; visitors: number; views: number }[]
  pages: Row[]
  sources: Row[]
  countries: Row[]
  devices: Row[]
}
interface Live {
  now: number
  pages: { path: string; n: number; title: string | null }[]
}

const LIVE_EVERY_MS = 15_000
const BAR = '#b5852f' // brand gold, adjusted to pass the chart colour checks on white

const PAGE_NAMES: Record<string, string> = {
  '/': 'Home',
  '/gallery': 'Gallery',
  '/collections': 'Collections',
  '/sizes': 'Sizes & Prices',
  '/custom': 'Custom art',
  '/about': 'About',
  '/contact': 'Contact',
  '/checkout': 'Checkout',
}
const titleCase = (s: string) => decodeURIComponent(s).replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())

function usePageName() {
  const t = useT()
  return (path: string, title?: string | null) => {
    if (PAGE_NAMES[path]) return t(PAGE_NAMES[path])
    const [, kind, slug] = path.split('/')
    if (kind === 'artwork' && slug) return title || titleCase(slug)
    if (kind === 'collections' && slug) return `${t('Collection')}: ${titleCase(slug)}`
    return path
  }
}

/** Visitors on the site right now, refreshed every 15 seconds. */
function LiveCard() {
  const t = useT()
  const pageName = usePageName()
  const [live, setLive] = useState<Live | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let stop = false
    const load = () =>
      api<Live>('/admin/visitors/live')
        .then((l) => !stop && (setLive(l), setFailed(false)))
        .catch(() => !stop && setFailed(true))
    load()
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), LIVE_EVERY_MS)
    return () => {
      stop = true
      clearInterval(timer)
    }
  }, [])

  return (
    <Card className="!bg-night text-ivory">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ivory/60">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
        </span>
        {t('Live now')}
      </div>
      <p className="mt-4 font-display text-7xl leading-none">{live ? live.now : '–'}</p>
      <p className="mt-2 text-sm text-ivory/70">{live?.now === 1 ? t('person on the website right now') : t('people on the website right now')}</p>
      {failed && <p className="mt-2 text-xs text-ruby">{t('Could not refresh. Retrying…')}</p>}
      {live && live.pages.length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-white/10 pt-4 text-sm">
          {live.pages.map((p) => (
            <li key={p.path} className="flex items-center justify-between gap-3">
              <span className="truncate text-ivory/80">{pageName(p.path, p.title)}</span>
              <span className="shrink-0 tabular-nums text-ivory">{p.n}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-[0.7rem] text-ivory/40">{t('Updates every 15 seconds.')}</p>
    </Card>
  )
}

/** Visitors per day: one bar per day, hover or tap a bar for the numbers. */
function DailyChart({ data }: { data: Stats['daily'] }) {
  const t = useT()
  const { lang } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => d.visitors))
  // A round top for the scale, e.g. 37 -> 40
  const step = 10 ** Math.floor(Math.log10(max))
  const top = Math.max(1, Math.ceil(max / step) * step)
  const fmt = (day: string, long = false) =>
    new Date(`${day}T00:00:00`).toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-GB', long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' })
  const ticks = [0, Math.floor((data.length - 1) / 2), data.length - 1]
  const h = hover != null ? data[hover] : null

  return (
    <div>
      <div className="relative flex h-56 pl-8" onMouseLeave={() => setHover(null)}>
        {/* Scale: recessive gridlines at 0, half and top */}
        {[0, 0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-ink/[0.07]" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 left-0 text-[0.65rem] tabular-nums text-stone">{Math.round(top * f)}</span>
          </div>
        ))}
        <div className={`relative flex flex-1 items-end ${data.length > 45 ? 'gap-px' : 'gap-[2px]'}`}>
          {data.map((d, i) => (
            <button
              key={d.day}
              type="button"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              aria-label={`${fmt(d.day, true)}: ${d.visitors} ${t('visitors')}, ${d.views} ${t('page views')}`}
              className="group flex h-full flex-1 items-end focus:outline-none"
            >
              <span
                className="block w-full rounded-t-[4px] transition-opacity"
                style={{ height: d.visitors ? `max(3px, ${(d.visitors / top) * 100}%)` : 0, background: BAR, opacity: hover == null || hover === i ? 1 : 0.45 }}
              />
            </button>
          ))}
          {h && hover != null && (
            <div
              className={`pointer-events-none absolute -top-3 z-10 -translate-y-full whitespace-nowrap ${hover < data.length * 0.2 ? '' : hover > data.length * 0.8 ? '-translate-x-full' : '-translate-x-1/2'} rounded-xl bg-night px-3 py-2 text-xs text-ivory shadow-lg`}
              style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}
            >
              <p className="font-medium">{fmt(h.day, true)}</p>
              <p className="tabular-nums">
                {h.visitors} {t('visitors')} · {h.views} {t('page views')}
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="relative mt-2 h-4 pl-8 text-[0.65rem] text-stone">
        {ticks.map((i) => (
          <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `calc(2rem + (100% - 2rem) * ${(i + 0.5) / data.length})` }}>
            {fmt(data[i].day)}
          </span>
        ))}
      </div>
      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>{t('Visitors per day')}</caption>
        <thead>
          <tr>
            <th>{t('Date')}</th>
            <th>{t('Visitors')}</th>
            <th>{t('Page views')}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <td>{fmt(d.day, true)}</td>
              <td>{d.visitors}</td>
              <td>{d.views}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A ranked list with a thin bar showing each row's share of the leader. */
function TopList({ title, Icon, rows, label, empty }: { title: string; Icon: typeof Eye; rows: Row[]; label: (r: Row) => string; empty: string }) {
  const t = useT()
  const max = Math.max(1, ...rows.map((r) => r.visitors))
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-gold" strokeWidth={1.7} />
        <h2 className="text-xl">{title}</h2>
        <span className="ml-auto text-[0.65rem] uppercase tracking-[0.14em] text-stone">{t('Visitors')}</span>
      </div>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.name} title={`${r.views} ${t('page views')}`}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate">{label(r)}</span>
                <span className="shrink-0 tabular-nums text-taupe">{r.visitors}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-ink/[0.05]">
                <div className="h-full rounded-full" style={{ width: `${(r.visitors / max) * 100}%`, background: BAR }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function Visitors() {
  const t = useT()
  const { lang } = useI18n()
  useTitle(t('Visitors'))
  const pageName = usePageName()
  const [days, setDays] = useState(30)
  const stats = useApi<Stats>(`/admin/visitors?days=${days}`)

  const countryName = (() => {
    try {
      const names = new Intl.DisplayNames([lang === 'si' ? 'si' : 'en'], { type: 'region' })
      return (code: string) => (code && code !== 'XX' && code !== 'T1' ? (names.of(code) ?? code) : t('Unknown'))
    } catch {
      return (code: string) => code || t('Unknown')
    }
  })()
  const sourceName = (s: string) => (!s ? t('Direct (typed, saved or shared links)') : s === 'google' ? 'Google' : s)
  const DEVICE: Record<string, string> = { mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer' }

  const s = stats.data
  const tiles = s && [
    { label: 'Visitors today', value: s.today.visitors, Icon: Users },
    { label: 'Page views today', value: s.today.views, Icon: Eye },
    { label: 'Visitors, last 7 days', value: s.week, Icon: Users },
    { label: `Visitors, last ${s.days} days`, value: s.total.visitors, sub: t('{n} page views', { n: s.total.views }), Icon: Users },
  ]

  return (
    <>
      <PageTitle title={t('Visitors')} text={t('How many people visit the website, what they look at and where they come from.')}>
        <button onClick={stats.reload} className="btn btn-outline btn-sm" disabled={stats.loading}>
          <RefreshCw className={`size-4 ${stats.loading ? 'animate-spin' : ''}`} /> {t('Refresh')}
        </button>
      </PageTitle>

      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <LiveCard />
        <div className="grid grid-cols-2 gap-3">
          {tiles
            ? tiles.map(({ label, value, sub, Icon }) => (
                <Card key={label}>
                  <Icon className="size-5 text-gold" strokeWidth={1.6} />
                  <p className="mt-4 font-display text-5xl leading-none tabular-nums">{value}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.14em] text-taupe">{t(label)}</p>
                  {sub && <p className="text-xs text-stone">{sub}</p>}
                </Card>
              ))
            : !stats.error && <div className="col-span-2"><Loading /></div>}
        </div>
      </div>

      {stats.error && (
        <div className="mt-6">
          <ErrorBox error={stats.error} onRetry={stats.reload} />
        </div>
      )}

      {s && (
        <>
          <Card className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">{t('Visitors per day')}</h2>
              <div role="radiogroup" aria-label={t('Time range')} className="inline-flex rounded-full border border-ink/10 bg-white p-1 text-xs">
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={days === d}
                    onClick={() => setDays(d)}
                    className={`rounded-full px-3 py-1.5 transition ${days === d ? 'bg-ink text-ivory' : 'text-taupe hover:text-ink'}`}
                  >
                    {t('{n} days', { n: d })}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-16">
              <DailyChart data={s.daily} />
            </div>
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <TopList title={t('Most viewed pages')} Icon={Eye} rows={s.pages} label={(r) => pageName(r.name, r.title)} empty={t('No visits yet.')} />
            <TopList title={t('Where visitors come from')} Icon={Link2} rows={s.sources} label={(r) => sourceName(r.name)} empty={t('No visits yet.')} />
            <TopList title={t('Countries')} Icon={Globe2} rows={s.countries} label={(r) => countryName(r.name)} empty={t('No visits yet.')} />
            <TopList
              title={t('Devices')}
              Icon={s.devices[0]?.name === 'desktop' ? Laptop : s.devices[0]?.name === 'tablet' ? Tablet : Smartphone}
              rows={s.devices}
              label={(r) => t(DEVICE[r.name] ?? r.name)}
              empty={t('No visits yet.')}
            />
          </div>

          <p className="mt-6 text-xs text-stone">
            {t('Each visitor is counted once per day. No cookies or personal details are stored, and your own visits are not counted while you are signed in here.')}
          </p>
        </>
      )}
    </>
  )
}
