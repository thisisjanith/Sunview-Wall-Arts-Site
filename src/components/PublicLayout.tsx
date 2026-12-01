import { Outlet } from 'react-router'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import { WhatsAppIcon } from './BrandIcons'
import { useLenis, useScrollOnNavigate } from '../hooks/useLenis'
import { useSite } from '../lib/site'
import { whatsappLink } from '../lib/format'

function FloatingWhatsApp() {
  const { settings } = useSite()
  if (!settings?.whatsapp) return null
  return (
    <a
      href={whatsappLink(settings.whatsapp, 'Hi Sunview! I would like to know more about your wall art.')}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#1faa53] p-3.5 text-white shadow-[0_14px_30px_-10px_rgb(20_120_60/0.7)] transition-all hover:pr-5"
    >
      <WhatsAppIcon className="size-6" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-500 group-hover:max-w-40">Chat with us</span>
    </a>
  )
}

export default function PublicLayout() {
  useLenis()
  useScrollOnNavigate()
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
