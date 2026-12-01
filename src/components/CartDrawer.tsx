import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../lib/cart'
import { money, sm } from '../lib/format'
import { useScrollLock } from '../hooks/useLenis'
import { WhatsAppIcon } from './BrandIcons'

export function QtyStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-full border border-ink/15">
      <button onClick={() => onChange(value - 1)} disabled={value <= 1} className="grid size-8 place-items-center disabled:opacity-30" aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className="w-6 text-center text-sm tabular-nums">{value}</span>
      <button onClick={() => onChange(value + 1)} disabled={value >= 20} className="grid size-8 place-items-center disabled:opacity-30" aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}

export default function CartDrawer() {
  const cart = useCart()
  const navigate = useNavigate()
  useScrollLock(cart.open)

  useEffect(() => {
    if (!cart.open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cart])

  return (
    <AnimatePresence>
      {cart.open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)} className="fixed inset-0 z-[70] bg-night/50 backdrop-blur-[2px]" />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-md flex-col bg-ivory shadow-2xl"
            role="dialog"
            aria-label="Your cart"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="font-display text-3xl">Your selection</h2>
              <button onClick={() => cart.setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close cart">
                <X className="size-5" />
              </button>
            </div>

            {cart.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag className="size-10 text-gold" strokeWidth={1.2} />
                <p className="mt-4 font-display text-2xl">Your cart is empty</p>
                <p className="mt-2 text-sm text-taupe">Find a piece you love, choose its layout and size, and it will wait for you here.</p>
                <button
                  onClick={() => {
                    cart.setOpen(false)
                    navigate('/gallery')
                  }}
                  className="btn btn-dark mt-8"
                >
                  Browse the gallery
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
                  {cart.items.map((i) => (
                    <li key={i.key} className="flex gap-4 py-5">
                      <Link to={`/artwork/${i.slug}`} onClick={() => cart.setOpen(false)} className="wall grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl p-2">
                        <img src={sm(i.image)} alt="" className="canvas-shadow max-h-full max-w-full object-contain" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link to={`/artwork/${i.slug}`} onClick={() => cart.setOpen(false)} className="font-display text-xl leading-tight hover:text-gold-deep">
                            {i.title}
                          </Link>
                          <button onClick={() => cart.remove(i.key)} className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-stone hover:bg-ink/5 hover:text-ruby" aria-label="Remove">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-taupe">
                          {i.layoutName} · {i.sizeLabel}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <QtyStepper value={i.qty} onChange={(n) => cart.setQty(i.key, n)} />
                          <span className="text-sm font-medium">{i.price == null ? 'On request' : money(i.price * i.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-ink/10 bg-linen px-6 py-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm uppercase tracking-[0.18em] text-taupe">Subtotal</span>
                    <span className="font-display text-3xl">{money(cart.total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-stone">{cart.hasOnRequest ? 'Some sizes are priced on request. ' : ''}No online payment. Your order is sent to us on WhatsApp.</p>
                  <button
                    onClick={() => {
                      cart.setOpen(false)
                      navigate('/checkout')
                    }}
                    className="btn mt-5 w-full bg-[#1faa53] text-white hover:bg-[#178a43]"
                  >
                    <WhatsAppIcon className="size-4" /> Order via WhatsApp
                  </button>
                  <button onClick={() => cart.setOpen(false)} className="mt-3 w-full text-center text-xs uppercase tracking-[0.18em] text-taupe hover:text-ink">
                    Continue browsing
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
