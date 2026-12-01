import { Link } from 'react-router'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo'
import { useSite } from '../lib/site'
import { telLink, whatsappLink } from '../lib/format'
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons'

export default function Footer() {
  const { settings, collections } = useSite()
  const s = settings
  const socials = [
    { href: s?.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: s?.instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: s?.tiktok, label: 'TikTok', Icon: TikTokIcon },
    { href: s?.whatsapp ? whatsappLink(s.whatsapp) : '', label: 'WhatsApp', Icon: WhatsAppIcon },
  ].filter((x) => x.href)

  return (
    <footer className="relative overflow-hidden bg-night text-ivory/75">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div className="container-x relative">
        <div className="flex flex-col items-center border-b border-white/10 py-12 text-center sm:py-16">
          <p className="script text-gold text-[2.6rem] leading-tight sm:text-6xl">Making walls more beautiful</p>
          <p className="mt-3 font-display text-2xl italic text-ivory/70">one artwork at a time.</p>
          <p className="mt-7 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[0.66rem] font-medium uppercase tracking-[0.22em] text-gold-light/80 sm:mt-8 sm:gap-x-5 sm:text-[0.7rem] sm:tracking-[0.32em]">
            <span>Art</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>Space</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>People</span>
            <span className="hidden text-white/20 sm:inline">|</span>
            <span>Inspiration</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:gap-12 sm:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 sm:col-span-1">
            <Logo light />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/60">{s?.intro}</p>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-white/15 transition-colors hover:border-gold hover:bg-gold hover:text-white">
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="eyebrow !text-gold-light">Explore</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                ['/gallery', 'Full gallery'],
                ['/sizes', 'Sizes & prices'],
                ['/custom', 'Custom wall art'],
                ['/about', 'Our story'],
                ['/contact', 'Contact us'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="link-underline hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="eyebrow !text-gold-light">Collections</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {collections.map((c) => (
                <li key={c.id}>
                  <Link to={`/collections/${c.slug}`} className="link-underline hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h4 className="eyebrow !text-gold-light">Visit & talk to us</h4>
            <ul className="mt-5 space-y-4 text-sm">
              {s?.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-gold-light" />
                  <a href={telLink(s.phone)} className="hover:text-white">
                    {s.phone}
                  </a>
                </li>
              )}
              {s?.whatsapp && (
                <li className="flex gap-3">
                  <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-gold-light" />
                  <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noreferrer" className="hover:text-white">
                    {s.whatsapp}
                  </a>
                </li>
              )}
              {s?.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold-light" />
                  <a href={`mailto:${s.email}`} className="break-all hover:text-white">
                    {s.email}
                  </a>
                </li>
              )}
              {s?.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold-light" />
                  <span className="whitespace-pre-line">{s.address}</span>
                </li>
              )}
              {s?.hours && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-gold-light" />
                  <span>{s.hours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-ivory/40 sm:flex-row sm:gap-3">
          <p>
            © {new Date().getFullYear()} {s?.businessName ?? 'Sunview Wall Arts Gallery'}. All rights reserved.
          </p>
          <p>
            Developed by{' '}
            <a href="https://tappyly.com" target="_blank" rel="noopener" className="text-ivory/70 underline-offset-4 transition-colors hover:text-gold-light hover:underline">
              Tappyly Technologies
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
