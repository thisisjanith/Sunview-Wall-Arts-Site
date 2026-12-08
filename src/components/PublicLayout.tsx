import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import { WhatsAppIcon } from './BrandIcons'
import { useLenis, useScrollOnNavigate } from '../hooks/useLenis'
import { useSite } from '../lib/site'
import { whatsappLink } from '../lib/format'
import { useVisitTracking } from '../hooks/useVisitTracking'

// Pages that already have their own WhatsApp buttons (or forms the bubble would cover on a phone)
const NO_BUBBLE_ON_PHONE = /^\/(artwork|checkout|custom|contact|sizes)(\/|$)/

/** True while the visitor is scrolling down the page (used to tuck the bubble away on phones). */
function useScrollingDown() {
  const [down, setDown] = useState(false)
  const [nearTop, setNearTop] = useState(true)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setNearTop(y < window.innerHeight * 0.6)
      if (Math.abs(y - last) < 8) return
      setDown(y > last && y > 120)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return { down, nearTop }
}

function FloatingWhatsApp() {
  const { settings } = useSite()
  const { pathname } = useLocation()
  const { down: scrollingDown, nearTop } = useScrollingDown()
  if (!settings?.whatsapp || pathname === '/checkout') return null
  // On the home page the hero already has big buttons, so the bubble waits until you scroll past it
  const hideOnPhone = NO_BUBBLE_ON_PHONE.test(pathname)
  const tuckAway = scrollingDown || (pathname === '/' && nearTop)
  return (
    <a
      href={whatsappLink(settings.whatsapp, 'Hi Sunview! I would like to know more about your wall art.')}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 items-center gap-2 rounded-full bg-[#1faa53] p-3 text-white shadow-[0_14px_30px_-10px_rgb(20_120_60/0.7)] transition-all duration-300 hover:pr-5 sm:bottom-5 sm:right-5 sm:flex sm:translate-y-0 sm:p-3.5 sm:opacity-100 ${
        hideOnPhone ? 'hidden' : 'flex'
      } ${tuckAway ? 'pointer-events-none translate-y-24 opacity-0 sm:pointer-events-auto' : ''}`}
    >
      <WhatsAppIcon className="size-5 sm:size-6" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-500 group-hover:max-w-40">Chat with us</span>
    </a>
  )
}

export default function PublicLayout() {
  useLenis()
  useScrollOnNavigate()
  useVisitTracking()
  const { error, reload } = useSite()

  return (
    <div className="grain flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        {error ? (
          <div className="container-x grid min-h-[70dvh] place-items-center pt-24 text-center">
            <div>
              <p className="font-display text-4xl">We couldn't load the gallery</p>
              <p className="mt-2 text-taupe">{error}</p>
              <button onClick={reload} className="btn btn-dark mt-6">
                Try again
              </button>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  )
}
