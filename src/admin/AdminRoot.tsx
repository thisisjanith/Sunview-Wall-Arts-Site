import { createContext, useCallback, useContext, useEffect, useState, type FormEvent } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import { Activity, ExternalLink, Frame, Images, Inbox, LayoutDashboard, Library, LogOut, Ruler, Settings } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import Logo from '../components/Logo'
import { Spinner } from '../components/Loader'
import { useTitle } from '../hooks/useTitle'
import { I18nProvider, LangSwitch, useT } from './i18n'

interface Admin {
  email: string
  mustChange: boolean
}

const AdminContext = createContext<{ admin: Admin; setAdmin: (a: Admin) => void; newCount: number; refreshCount: () => void } | null>(null)
export const useAdmin = () => useContext(AdminContext)!

const NAV = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/artworks', label: 'Artworks', Icon: Images },
  { to: '/admin/collections', label: 'Collections', Icon: Library },
  { to: '/admin/sizes', label: 'Sizes & Prices', Icon: Ruler },
  { to: '/admin/requests', label: 'Orders & Enquiries', Icon: Inbox, badge: true },
  { to: '/admin/visitors', label: 'Visitors', Icon: Activity },
  { to: '/admin/settings', label: 'Settings', Icon: Settings },
]

function Login({ onDone }: { onDone: (a: Admin) => void }) {
  const t = useT()
  useTitle(t('Admin sign in'))
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setBusy(true)
    try {
      onDone(await api<Admin>('/admin/login', { body: { email: fd.get('email'), password: fd.get('password') } }))
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-night lg:block">
        <img src="/brand/hero.webp" alt="" className="absolute inset-0 size-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="script text-gold text-5xl">{t('Welcome back')}</p>
          <p className="mt-2 font-display text-3xl">{t('Manage your gallery, orders and prices in one place.')}</p>
        </div>
      </div>
      <div className="relative grid place-items-center bg-ivory p-6">
        <LangSwitch className="absolute right-5 top-5" />
        <form onSubmit={submit} className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-10 text-4xl">{t('Admin sign in')}</h1>
          <p className="mt-1 text-sm text-taupe">{t('Sunview Wall Arts Gallery control panel')}</p>
          <label className="mt-8 block">
            <span className="label">{t('Email')}</span>
            <input name="email" type="email" required autoComplete="username" className="field" />
          </label>
          <label className="mt-4 block">
            <span className="label">{t('Password')}</span>
            <input name="password" type="password" required autoComplete="current-password" className="field" />
          </label>
          <button disabled={busy} className="btn btn-dark mt-7 w-full">
            {busy && <Spinner className="size-4" />} {t('Sign in')}
          </button>
          <Link to="/" className="mt-6 block text-center text-xs uppercase tracking-[0.16em] text-stone hover:text-ink">
            {t('← Back to website')}
          </Link>
        </form>
      </div>
    </div>
  )
}

function AdminApp() {
  const t = useT()
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [checking, setChecking] = useState(true)
  const [newCount, setNewCount] = useState(0)
  const { pathname } = useLocation()

  useEffect(() => {
    api<Admin>('/admin/me')
      .then(setAdmin)
      .catch((e) => {
        if (!(e instanceof ApiError && e.status === 401)) toast.error(e.message)
      })
      .finally(() => setChecking(false))
  }, [])

  const refreshCount = useCallback(() => {
    api<{ newRequests: number }>('/admin/stats')
      .then((s) => setNewCount(s.newRequests))
      .catch(() => {})
  }, [])
  useEffect(() => {
    if (admin) refreshCount()
  }, [admin, pathname, refreshCount])

  if (checking)
    return (
      <div className="grid min-h-dvh place-items-center text-gold">
        <Spinner className="size-8" />
      </div>
    )
  if (!admin) return <Login onDone={setAdmin} />

  const logout = async () => {
    await api('/admin/logout', { method: 'POST' }).catch(() => {})
    setAdmin(null)
  }

  return (
    <AdminContext.Provider value={{ admin, setAdmin, newCount, refreshCount }}>
      <div className="min-h-dvh bg-[#f5f1ea] lg:pl-64">
        {/* Sidebar (desktop) */}
        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-night px-4 py-6 text-ivory lg:flex">
          <Link to="/admin" className="px-2">
            <Logo light compact />
          </Link>
          <p className="mt-3 px-2 text-[0.62rem] uppercase tracking-[0.3em] text-gold-light/70">{t('Admin panel')}</p>
          <nav className="mt-8 flex-1 space-y-1">
            {NAV.map(({ to, label, Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-white/10 text-white' : 'text-ivory/60 hover:bg-white/5 hover:text-white'}`}
              >
                <Icon className="size-[1.1rem] shrink-0" strokeWidth={1.6} />
                <span className="flex-1">{t(label)}</span>
                {badge && newCount > 0 && <span className="rounded-full bg-ruby px-2 py-0.5 text-[0.65rem] font-semibold">{newCount}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="mb-3 px-1">
            <p className="mb-2 px-2 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/40">Language / භාෂාව</p>
            <LangSwitch dark />
          </div>
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ivory/60 hover:bg-white/5 hover:text-white">
            <ExternalLink className="size-[1.1rem]" strokeWidth={1.6} /> {t('View website')}
          </a>
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="truncate px-3 text-xs text-ivory/40">{admin.email}</p>
            <button onClick={logout} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ivory/60 hover:bg-white/5 hover:text-white">
              <LogOut className="size-[1.1rem]" strokeWidth={1.6} /> {t('Sign out')}
            </button>
          </div>
        </aside>

        {/* Top bar (mobile) */}
        <header className="sticky top-0 z-30 bg-night text-ivory lg:hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <Link to="/admin">
              <Logo light compact />
            </Link>
            <div className="flex items-center gap-1">
              <LangSwitch dark />
              <a href="/" target="_blank" rel="noreferrer" className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label={t('View website')}>
                <ExternalLink className="size-4" />
              </a>
              <button onClick={logout} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label={t('Sign out')}>
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 no-scrollbar">
            {NAV.map(({ to, label, Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs ${isActive ? 'bg-gold text-white' : 'bg-white/5 text-ivory/70'}`}>
                <Icon className="size-3.5" />
                {t(label)}
                {badge && newCount > 0 && <span className="rounded-full bg-ruby px-1.5 text-[0.6rem]">{newCount}</span>}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          {admin.mustChange && !pathname.startsWith('/admin/settings') && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-ruby/20 bg-ruby/5 p-4 text-sm sm:flex-row sm:items-center">
              <Frame className="size-5 shrink-0 text-ruby" />
              <p className="flex-1">{t("You're using the default admin password. Please set your own so nobody else can sign in.")}</p>
              <Link to="/admin/settings#account" className="btn btn-dark btn-sm">
                {t('Change password')}
              </Link>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </AdminContext.Provider>
  )
}

export default function AdminRoot() {
  return (
    <I18nProvider>
      <AdminApp />
    </I18nProvider>
  )
}
