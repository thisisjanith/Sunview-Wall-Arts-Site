import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react'
import Logo from './Logo'
import { useSite } from '../lib/site'
import { useCart } from '../lib/cart'
import { sm, whatsappLink } from '../lib/format'
import { WhatsAppIcon } from './BrandIcons'
import { useScrollLock } from '../hooks/useLenis'

const LINKS = [
  { to: '/gallery', label: 'Gallery' },
  { to: '/collections', label: 'Collections', mega: true },
  { to: '/sizes', label: 'Sizes & Prices' },
  { to: '/custom', label: 'Custom Art' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { settings, collections } = useSite()
  const cart = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useScrollLock(open)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  const overHero = pathname === '/' && !scrolled && !open
  const tone = overHero ? 'text-white' : 'text-ink'

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        {settings?.announcement && (
          <div
            className={`overflow-hidden bg-espresso text-center text-gold-pale/90 uppercase transition-all duration-500 ${scrolled ? 'max-h-0' : 'max-h-12'}`}
          >
            <p className="container-x py-1.5 text-[0.6rem] leading-snug tracking-[0.12em] sm:truncate sm:py-2 sm:text-[0.7rem] sm:tracking-[0.2em]">{settings.announcement}</p>
          </div>
        )}
        <div
          className={`transition-all duration-500 ${
            overHero ? 'bg-gradient-to-b from-black/35 to-transparent' : 'border-b border-ink/[0.07] bg-ivory/85 shadow-[0_8px_30px_-18px_rgb(30_25_19/0.25)] backdrop-blur-xl'
          }`}
        >
          <nav className={`container-x flex items-center justify-between transition-all duration-500 ${scrolled ? 'h-16' : 'h-20'} ${tone}`}>
            <Link to="/" aria-label="Sunview Wall Arts Gallery home" className="shrink-0">
              <Logo light={overHero} />
            </Link>

            <ul className="hidden items-center gap-8 lg:flex">
              {LINKS.map((l) => (
                <li key={l.to} className="group relative">
                  <NavLink
                    to={l.to}
                    className={({ isActive }) =>
                      `link-underline flex items-center gap-1 py-2 text-[0.78rem] font-medium uppercase tracking-[0.18em] transition-opacity ${isActive ? 'opacity-100' : 'opacity-80 hover:opacity-100'}`
                    }
                  >
                    {l.label}
                    {l.mega && <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />}
                  </NavLink>
                  {l.mega && collections.length > 0 && (
                    <div className="invisible absolute left-1/2 top-full w-[40rem] -translate-x-1/2 translate-y-2 pt-4 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-ink/5 bg-linen p-3 text-ink shadow-[0_30px_60px_-25px_rgb(30_25_19/0.45)]">
                        {collections.map((c) => (
                          <Link key={c.id} to={`/collections/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-cream">
                            <img src={sm(c.cover)} alt="" className="size-12 shrink-0 rounded-lg object-cover" loading="lazy" />
                            <span className="min-w-0">
                              <span className="block truncate font-display text-lg leading-tight">{c.name}</span>
                              <span className="block truncate text-xs text-stone">{c.tagline}</span>
                            </span>
                          </Link>
                        ))}
                        <Link to="/collections" className="col-span-2 mt-1 rounded-xl bg-ink px-4 py-3 text-center text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ivory hover:bg-gold-deep">
                          View all collections
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1">
              {settings?.whatsapp && (
                <a href={whatsappLink(settings.whatsapp, 'Hi Sunview! I would like to know more about your wall art.')} target="_blank" rel="noreferrer" className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-black/5 sm:grid" aria-label="Chat on WhatsApp">
                  <WhatsAppIcon className="size-[1.15rem]" />
                </a>
              )}
              <button onClick={() => cart.setOpen(true)} className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-black/5" aria-label={`Open cart (${cart.count} items)`}>
                <ShoppingBag className="size-[1.2rem]" strokeWidth={1.6} />
                {cart.count > 0 && <span className="absolute right-1 top-1 grid size-[1.15rem] place-items-center rounded-full bg-ruby text-[0.62rem] font-semibold text-white">{cart.count}</span>}
              </button>
              <button onClick={() => setOpen((v) => !v)} className="grid size-11 place-items-center rounded-full lg:hidden" aria-label="Menu" aria-expanded={open}>
                {open ? <X className="size-6" strokeWidth={1.5} /> : <Menu className="size-6" strokeWidth={1.5} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-ivory pt-28 lg:hidden"
            data-lenis-prevent
          >
            <div className="container-x pb-12">
              <ul className="space-y-1">
                {[{ to: '/', label: 'Home' }, ...LINKS].map((l, i) => (
                  <motion.li key={l.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                    <NavLink to={l.to} end className={({ isActive }) => `block py-2 font-display text-[2.4rem] leading-tight ${isActive ? 'text-gold-deep italic' : 'text-ink'}`}>
                      {l.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="rule-gold my-8" />
              <p className="eyebrow">Collections</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {collections.map((c) => (
                  <Link key={c.id} to={`/collections/${c.slug}`} className="rounded-full border border-ink/15 px-4 py-2 text-sm">
                    {c.name}
                  </Link>
                ))}
              </div>
              {settings?.whatsapp && (
                <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer" className="btn btn-dark mt-10 w-full">
                  <WhatsAppIcon className="size-4" /> Chat on WhatsApp
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
