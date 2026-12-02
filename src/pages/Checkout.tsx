import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { CheckCircle2, MessageCircle, ShoppingBag, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { useCart } from '../lib/cart'
import { useSite } from '../lib/site'
import { money, sm, whatsappLink } from '../lib/format'
import { useTitle } from '../hooks/useTitle'
import { Spinner } from '../components/Loader'
import { QtyStepper } from '../components/CartDrawer'
import { WhatsAppIcon } from '../components/BrandIcons'
import type { OrderItem } from '../lib/types'
import { Field } from './Custom'

interface Placed {
  ref: string
  items: OrderItem[]
  total: number | null
  name: string
  phone: string
  city: string
  address: string
  message: string
}

/**
 * The WhatsApp message the customer sends us: everything needed to confirm the order.
 * The first artwork's link goes at the top so WhatsApp shows it as a preview card with the picture;
 * every item also carries its own link.
 */
function orderMessage(p: Placed) {
  const link = (slug: string) => `${window.location.origin}/artwork/${slug}`
  return [
    p.items[0] ? link(p.items[0].slug) : '',
    '',
    `Hi Sunview! I'd like to place an order (ref ${p.ref}).`,
    '',
    ...p.items.map((i, k) => `${k + 1}. ${i.title}${i.code ? ` (${i.code})` : ''}\n   ${i.layout}, ${i.size}\n   Qty ${i.qty}: ${money(i.price == null ? null : i.price * i.qty)}${p.items.length > 1 ? `\n   ${link(i.slug)}` : ''}`),
    '',
    `Total: ${money(p.total)}`,
    '',
    `Name: ${p.name}`,
    `Phone: ${p.phone}`,
    p.address || p.city ? `Deliver to: ${[p.address, p.city].filter(Boolean).join(', ')}` : '',
    p.message ? `Note: ${p.message}` : '',
  ]
    .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
    .join('\n')
    .trim()
}

export default function Checkout() {
  useTitle('Order via WhatsApp')
  const cart = useCart()
  const { settings } = useSite()
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState<Placed | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const body = {
      name: String(fd.get('name') || ''),
      phone: String(fd.get('phone') || ''),
      city: String(fd.get('city') || ''),
      address: String(fd.get('address') || ''),
      message: String(fd.get('message') || ''),
      items: cart.items.map((i) => ({ artworkId: i.artworkId, layoutId: i.layoutId, sizeIndex: i.sizeIndex, qty: i.qty })),
    }
    // Open the tab now (while we still have the click) so pop-up blockers allow it
    const waTab = settings?.whatsapp ? window.open('', '_blank') : null
    setBusy(true)
    try {
      const res = await api<{ ref: string; items: OrderItem[]; total: number | null }>('/orders', { body })
      const order: Placed = { ...res, name: body.name, phone: body.phone, city: body.city, address: body.address, message: body.message }
      if (settings?.whatsapp) {
        const link = whatsappLink(settings.whatsapp, orderMessage(order))
        if (waTab) {
          waTab.opener = null
          waTab.location.href = link
        } else {
          window.location.href = link
        }
      }
      setPlaced(order)
      cart.clear()
      window.scrollTo({ top: 0 })
    } catch (err) {
      waTab?.close()
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (placed) {
    return (
      <div className="container-x grid min-h-[80dvh] place-items-center pb-20 pt-36">
        <div className="w-full max-w-xl rounded-[1.75rem] border border-gold/30 bg-linen p-8 text-center sm:p-14">
          <CheckCircle2 className="mx-auto size-14 text-gold" strokeWidth={1.2} />
          <p className="script text-gold mt-4 text-5xl">Thank you</p>
          <h1 className="mt-1 text-4xl sm:text-5xl">Almost done!</h1>
          <p className="mt-4 text-taupe">
            {settings?.whatsapp ? (
              <>
                Your order <strong className="font-medium text-ink">{placed.ref}</strong> is ready in WhatsApp. Just press <strong className="font-medium text-ink">Send</strong> there and we'll reply to confirm the details, delivery and payment.
              </>
            ) : (
              <>
                We've received your order <strong className="font-medium text-ink">{placed.ref}</strong> and will call you shortly to confirm it.
              </>
            )}
          </p>
          <ul className="mt-8 divide-y divide-ink/10 rounded-2xl bg-ivory text-left text-sm">
            {placed.items.map((i, k) => (
              <li key={k} className="flex justify-between gap-4 px-5 py-3">
                <span>
                  {i.title} <span className="text-stone">· {i.size} × {i.qty}</span>
                </span>
                <span className="shrink-0">{money(i.price == null ? null : i.price * i.qty)}</span>
              </li>
            ))}
            <li className="flex justify-between px-5 py-3 font-medium">
              <span>Total</span>
              <span>{money(placed.total)}</span>
            </li>
          </ul>
          {settings?.whatsapp && (
            <a href={whatsappLink(settings.whatsapp, orderMessage(placed))} target="_blank" rel="noreferrer" className="btn mt-8 w-full bg-[#1faa53] text-white hover:bg-[#178a43]">
              <WhatsAppIcon className="size-4" /> WhatsApp didn't open? Tap here
            </a>
          )}
          <Link to="/gallery" className="btn btn-outline mt-3 w-full">
            Continue browsing
          </Link>
        </div>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-x grid min-h-[75dvh] place-items-center pt-28 text-center">
        <div>
          <ShoppingBag className="mx-auto size-12 text-gold" strokeWidth={1.1} />
          <h1 className="mt-5 text-5xl">Your cart is empty</h1>
          <p className="mt-2 text-taupe">Choose an artwork, pick a layout and size, then come back here.</p>
          <Link to="/gallery" className="btn btn-dark mt-8">
            Browse the gallery
          </Link>
        </div>
      </div>
    )
  }

  const steps = ['Add your details below', 'Tap “Send order on WhatsApp”', 'Press Send in WhatsApp. We confirm delivery & payment with you']

  return (
    <div className="container-x pb-20 pt-32 sm:pb-28 sm:pt-40">
      <h1 className="text-[2.6rem] leading-[1.02] sm:text-6xl">
        Order via <span className="script text-gold">WhatsApp</span>
      </h1>
      <p className="mt-3 max-w-xl text-taupe">No online payment. Your order is sent to us as a WhatsApp message and we confirm everything with you personally before we print.</p>

      <ol className="mt-6 grid gap-2 sm:mt-8 sm:grid-cols-3 sm:gap-3">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3 rounded-2xl border border-gold/25 bg-linen px-3.5 py-2.5 text-[0.82rem] sm:px-4 sm:py-3 sm:text-sm">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs text-ivory">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.8fr]">
        <form id="checkout" onSubmit={submit} className="rounded-[1.5rem] border border-ink/[0.08] bg-linen p-5 sm:p-10">
          <h2 className="text-3xl">Your details</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Full name *" name="name" required autoComplete="name" />
            <Field label="Phone / WhatsApp *" name="phone" required type="tel" autoComplete="tel" placeholder="07X XXX XXXX" />
            <Field label="City" name="city" autoComplete="address-level2" />
            <label className="block sm:col-span-2">
              <span className="label">Delivery address</span>
              <textarea name="address" rows={3} className="field" autoComplete="street-address" />
            </label>
          </div>
          <label className="mt-6 block">
            <span className="label">Notes (optional)</span>
            <textarea name="message" rows={3} className="field" placeholder="Preferred delivery date, colour changes, anything we should know…" />
          </label>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.5rem] bg-espresso p-6 text-ivory sm:p-8">
            <h2 className="text-3xl">Order summary</h2>
            <ul className="mt-6 divide-y divide-white/10">
              {cart.items.map((i) => (
                <li key={i.key} className="flex gap-4 py-4">
                  <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/5 p-1.5">
                    <img src={sm(i.image)} alt="" className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <p className="font-display text-lg leading-tight">{i.title}</p>
                      <button onClick={() => cart.remove(i.key)} className="text-ivory/40 hover:text-ruby" aria-label="Remove">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <p className="text-xs text-ivory/55">
                      {i.layoutName} · {i.sizeLabel}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="[&_*]:border-white/20">
                        <QtyStepper value={i.qty} onChange={(n) => cart.setQty(i.key, n)} />
                      </div>
                      <span className="text-sm">{i.price == null ? 'On request' : money(i.price * i.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-white/10 pt-5 text-sm">
              <div className="flex justify-between text-ivory/65">
                <span>Delivery</span>
                <span>Confirmed on WhatsApp</span>
              </div>
              <div className="flex items-baseline justify-between pt-2">
                <span className="uppercase tracking-[0.18em] text-ivory/65">Total</span>
                <span className="font-display text-4xl text-gold-light">{money(cart.total)}</span>
              </div>
              {cart.hasOnRequest && <p className="text-xs text-ivory/50">Plus items priced on request.</p>}
            </div>
            <button form="checkout" disabled={busy} className="btn mt-7 w-full bg-[#1faa53] text-white hover:bg-[#178a43]">
              {busy ? <Spinner className="size-4" /> : <WhatsAppIcon className="size-4" />} Send order on WhatsApp
            </button>
            <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-ivory/45">
              <MessageCircle className="mt-px size-3.5 shrink-0" /> No payment now. We reply on WhatsApp to confirm.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
