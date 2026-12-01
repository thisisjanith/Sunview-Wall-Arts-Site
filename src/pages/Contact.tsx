import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { api } from '../lib/api'
import { useSite } from '../lib/site'
import { telLink, whatsappLink } from '../lib/format'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import { Spinner } from '../components/Loader'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '../components/BrandIcons'
import { Field } from './Custom'

export default function Contact() {
  useTitle('Contact')
  const { settings: s } = useSite()
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const form = new FormData()
    form.set('type', 'contact')
    for (const k of ['name', 'phone', 'email', 'message']) form.set(k, String(fd.get(k) || ''))
    setBusy(true)
    try {
      await api('/requests', { form })
      setSent(true)
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const cards = [
    s?.whatsapp && { Icon: WhatsAppIcon, title: 'WhatsApp', value: s.whatsapp, href: whatsappLink(s.whatsapp), external: true },
    s?.phone && { Icon: Phone, title: 'Call us', value: s.phone, href: telLink(s.phone) },
    s?.email && { Icon: Mail, title: 'Email', value: s.email, href: `mailto:${s.email}` },
    s?.address && { Icon: MapPin, title: 'Studio', value: s.address },
    s?.hours && { Icon: Clock, title: 'Opening hours', value: s.hours },
  ].filter(Boolean) as { Icon: React.ComponentType<{ className?: string }>; title: string; value: string; href?: string; external?: boolean }[]

  const socials = [
    { href: s?.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: s?.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: s?.tiktok, label: 'TikTok', Icon: TikTokIcon },
  ].filter((x) => x.href)

  return (
    <>
      <PageHeader eyebrow="Contact" title="Let's talk about" script="your walls" text="Questions about sizes, framing, delivery or a custom piece? We're happy to help." />
      <div className="container-x grid gap-10 pb-28 lg:grid-cols-[0.8fr_1fr]">
        <Reveal className="space-y-3">
          {cards.map(({ Icon, title, value, href, external }) => {
            const inner = (
              <>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ivory text-gold-deep">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-[0.18em] text-stone">{title}</span>
                  <span className="mt-0.5 block whitespace-pre-line break-words font-display text-xl">{value}</span>
                </span>
              </>
            )
            return href ? (
              <a key={title} href={href} target={external ? '_blank' : undefined} rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-ink/[0.08] bg-linen p-5 transition hover:border-gold">
                {inner}
              </a>
            ) : (
              <div key={title} className="flex items-center gap-4 rounded-2xl border border-ink/[0.08] bg-linen p-5">
                {inner}
              </div>
            )
          })}
          {socials.length > 0 && (
            <div className="flex items-center gap-3 pt-4">
              <span className="text-xs uppercase tracking-[0.18em] text-stone">Follow us</span>
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-ink/15 transition hover:border-gold hover:bg-gold hover:text-white">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          {sent ? (
            <div className="grid h-full place-items-center rounded-[1.5rem] border border-gold/30 bg-linen p-12 text-center">
              <div>
                <CheckCircle2 className="mx-auto size-12 text-gold" strokeWidth={1.2} />
                <p className="mt-5 font-display text-4xl">Message sent</p>
                <p className="mt-2 text-taupe">Thank you. We'll get back to you very soon.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-[1.5rem] border border-ink/[0.08] bg-linen p-6 sm:p-10">
              <h2 className="text-4xl">Send us a message</h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field label="Your name *" name="name" required autoComplete="name" />
                <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
                <div className="sm:col-span-2">
                  <Field label="Email" name="email" type="email" autoComplete="email" />
                </div>
                <label className="block sm:col-span-2">
                  <span className="label">Message *</span>
                  <textarea name="message" required rows={6} className="field" />
                </label>
              </div>
              <p className="mt-3 text-xs text-stone">Please leave a phone number or email so we can reply.</p>
              <button disabled={busy} className="btn btn-dark mt-7">
                {busy && <Spinner className="size-4" />} Send message
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </>
  )
}
