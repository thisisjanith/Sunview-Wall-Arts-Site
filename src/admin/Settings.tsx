import { useEffect, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router'
import { toast } from 'sonner'
import { Download, KeyRound } from 'lucide-react'
import { api } from '../lib/api'
import { useTitle } from '../hooks/useTitle'
import { Card, ErrorBox, Loading, PageTitle, useApi } from './ui'
import { useAdmin } from './AdminRoot'
import { useT } from './i18n'
import { Spinner } from '../components/Loader'
import type { Settings as SiteSettings } from '../lib/types'

type FieldDef = { key: keyof SiteSettings; label: string; placeholder?: string; long?: boolean; hint?: string }

const GROUPS: { title: string; text: string; fields: FieldDef[] }[] = [
  {
    title: 'Contact details',
    text: 'Shown in the footer, contact page and used for all WhatsApp buttons.',
    fields: [
      { key: 'whatsapp', label: 'WhatsApp number', placeholder: '077 123 4567', hint: 'Order and chat buttons appear on the website once this is filled in.' },
      { key: 'phone', label: 'Phone number', placeholder: '077 123 4567' },
      { key: 'email', label: 'Email', placeholder: 'hello@sunview.lk' },
      { key: 'hours', label: 'Opening hours', placeholder: 'Mon – Sat, 9.00 am – 7.00 pm' },
      { key: 'address', label: 'Address / location', long: true },
    ],
  },
  {
    title: 'Social media',
    text: 'Full links to your pages, e.g. https://facebook.com/yourpage',
    fields: [
      { key: 'facebook', label: 'Facebook page', placeholder: 'https://facebook.com/…' },
      { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/…' },
      { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@…' },
    ],
  },
  {
    title: 'Website text',
    text: 'Short messages shown around the site.',
    fields: [
      { key: 'businessName', label: 'Business name' },
      { key: 'tagline', label: 'Tagline' },
      { key: 'intro', label: 'Introduction (home page & footer)', long: true },
      { key: 'announcement', label: 'Announcement bar (top of every page)', hint: 'Leave empty to hide the bar.' },
      { key: 'deliveryNote', label: 'Delivery information', long: true },
      { key: 'paymentNote', label: 'Payment information', long: true },
    ],
  },
]

function Account() {
  const t = useT()
  const { admin, setAdmin } = useAdmin()
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (fd.get('next') !== fd.get('confirm')) return toast.error(t('The new passwords do not match.'))
    setBusy(true)
    try {
      const res = await api<{ email: string }>('/admin/password', { body: { email: fd.get('email'), current: fd.get('current'), next: fd.get('next') } })
      setAdmin({ email: res.email, mustChange: false })
      toast.success(t('Your login details are updated'))
      form.reset()
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card>
      <form onSubmit={submit} id="account" className="scroll-mt-24">
        <div className="flex items-center gap-2">
          <KeyRound className="size-5 text-gold" />
          <h2 className="text-2xl">{t('Your login')}</h2>
        </div>
        <p className="mt-1 text-sm text-taupe">{t('Change the email and password you use to sign in to this panel.')}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="label">{t('Login email')}</span>
            <input name="email" type="email" defaultValue={admin.email} required className="field" autoComplete="username" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label">{t('Current password')}</span>
            <input name="current" type="password" required className="field" autoComplete="current-password" />
          </label>
          <label className="block">
            <span className="label">{t('New password')}</span>
            <input name="next" type="password" required minLength={8} className="field" autoComplete="new-password" />
          </label>
          <label className="block">
            <span className="label">{t('Repeat new password')}</span>
            <input name="confirm" type="password" required minLength={8} className="field" autoComplete="new-password" />
          </label>
        </div>
        <button disabled={busy} className="btn btn-dark btn-sm mt-5">
          {busy && <Spinner className="size-4" />} {t('Update login')}
        </button>
      </form>
    </Card>
  )
}

export default function Settings() {
  const t = useT()
  useTitle(`${t('Settings')} · Admin`)
  const { hash } = useLocation()
  const settings = useApi<SiteSettings>('/admin/settings')
  const [form, setForm] = useState<SiteSettings | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (settings.data) setForm(settings.data)
  }, [settings.data])

  useEffect(() => {
    if (hash && form) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }, [hash, form])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      setForm(await api<SiteSettings>('/admin/settings', { method: 'PUT', body: form }))
      toast.success(t('Settings saved. The website is updated.'))
    } catch (err) {
      toast.error(t((err as Error).message))
    } finally {
      setBusy(false)
    }
  }

  if (settings.loading && !form) return <Loading />
  if (settings.error) return <ErrorBox error={settings.error} onRetry={settings.reload} />
  if (!form) return null

  return (
    <>
      <PageTitle title={t('Settings')} text={t('Your business details, website text and login.')} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={save} className="space-y-6">
          {GROUPS.map((g) => (
            <Card key={g.title}>
              <h2 className="text-2xl">{t(g.title)}</h2>
              <p className="mt-1 text-sm text-taupe">{t(g.text)}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {g.fields.map((f) => (
                  <label key={f.key} className={`block ${f.long ? 'sm:col-span-2' : ''}`}>
                    <span className="label">{t(f.label)}</span>
                    {f.long ? (
                      <textarea value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} rows={3} className="field" placeholder={f.placeholder} />
                    ) : (
                      <input value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="field" placeholder={f.placeholder} />
                    )}
                    {f.hint && <span className="mt-1 block text-xs text-stone">{t(f.hint)}</span>}
                  </label>
                ))}
              </div>
            </Card>
          ))}
          <div className="sticky bottom-4 z-10">
            <button disabled={busy} className="btn btn-gold w-full shadow-xl">
              {busy && <Spinner className="size-4" />} {t('Save settings')}
            </button>
          </div>
        </form>

        <div className="space-y-6">
          <Account />
          <Card>
            <div className="flex items-center gap-2">
              <Download className="size-5 text-gold" />
              <h2 className="text-2xl">{t('Backup')}</h2>
            </div>
            <p className="mt-1 text-sm text-taupe">
              {t("Download a copy of your database (artworks, prices, orders and settings). Keep it somewhere safe, like Google Drive. Uploaded images are stored in the server's data/uploads folder.")}
            </p>
            <a href="/api/admin/backup" className="btn btn-outline btn-sm mt-5">
              <Download className="size-4" /> {t('Download backup')}
            </a>
          </Card>
        </div>
      </div>
    </>
  )
}
