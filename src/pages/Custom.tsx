import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Camera, CheckCircle2, ImagePlus, MessageCircle, PenTool, Truck, X } from 'lucide-react'
import { api } from '../lib/api'
import { useSite } from '../lib/site'
import { whatsappLink } from '../lib/format'
import { prepareImage } from '../lib/resize'
import { useTitle } from '../hooks/useTitle'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import { Spinner } from '../components/Loader'
import { WhatsAppIcon } from '../components/BrandIcons'

const IDEAS = ['Family portrait', 'Wedding photo', 'Religious art', 'Landscape / place', 'Company logo or office art', 'Pet portrait', 'Something else']
const ROOMS = ['Living room', 'Bedroom', 'Dining', 'Prayer room', 'Office / Reception', 'Hotel / Restaurant', 'Other']

export default function Custom() {
  useTitle('Custom Wall Art')
  const { settings, layouts } = useSite()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const pick = (f: File | undefined) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return toast.error('Please choose an image file.')
    if (f.size > 40 * 1024 * 1024) return toast.error('Please choose an image under 40 MB.')
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const details = {
      idea: String(fd.get('idea') || ''),
      room: String(fd.get('room') || ''),
      layout: String(fd.get('layout') || ''),
      wallWidth: String(fd.get('wallWidth') || ''),
      wallHeight: String(fd.get('wallHeight') || ''),
      budget: String(fd.get('budget') || ''),
    }
    const form = new FormData()
    form.set('type', 'custom')
    for (const k of ['name', 'phone', 'email', 'city', 'message']) form.set(k, String(fd.get(k) || ''))
    form.set('details', JSON.stringify(details))
    setBusy(true)
    try {
      if (file) {
        // Shrink big phone photos before sending (faster on mobile data)
        const { image, thumb } = await prepareImage(file, 2200)
        const ext = image.type === 'image/webp' ? 'webp' : 'jpg'
        form.set('image', image, `photo.${ext}`)
        form.set('thumb', thumb, `photo-sm.${ext}`)
      }
      const { ref } = await api<{ ref: string }>('/requests', { form })
      setDone(ref)
      formRef.current?.reset()
      setFile(null)
      setPreview('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const steps = [
    { Icon: Camera, title: 'Share your idea', text: 'Upload a photo or describe what you imagine.' },
    { Icon: PenTool, title: 'We design', text: 'Our designers send you a preview to approve.' },
    { Icon: MessageCircle, title: 'You approve', text: 'Adjust colours and size until it is perfect.' },
    { Icon: Truck, title: 'We deliver', text: 'Printed, framed and delivered ready to hang.' },
  ]

  return (
    <>
      <PageHeader eyebrow="Custom wall art" title="Your story, made into" script="art" text="Family photos, sacred moments, favourite places, your brand: we design, print and frame custom pieces sized exactly for your wall." />

      <div className="container-x pb-28">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {steps.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.07} className="rounded-2xl border border-gold/20 bg-linen p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <Icon className="size-6 text-gold-deep" strokeWidth={1.4} />
                <span className="script text-gold text-3xl">{i + 1}</span>
              </div>
              <p className="mt-3 font-display text-xl leading-tight sm:mt-4 sm:text-2xl">{title}</p>
              <p className="mt-1 text-sm text-taupe">{text}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-10 sm:mt-16 lg:grid-cols-[1fr_0.42fr]">
          <Reveal>
            {done ? (
              <div className="rounded-[1.5rem] border border-gold/30 bg-linen p-10 text-center sm:p-16">
                <CheckCircle2 className="mx-auto size-14 text-gold" strokeWidth={1.2} />
                <h2 className="mt-6 text-5xl">Thank you!</h2>
                <p className="mx-auto mt-3 max-w-md text-taupe">
                  Your request <strong className="font-medium text-ink">{done}</strong> has reached our design team. We'll contact you within one working day with ideas and a quote.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {settings?.whatsapp && (
                    <a href={whatsappLink(settings.whatsapp, `Hi Sunview! I just sent a custom art request (${done}).`)} target="_blank" rel="noreferrer" className="btn btn-dark">
                      <WhatsAppIcon className="size-4" /> Follow up on WhatsApp
                    </a>
                  )}
                  <button onClick={() => setDone(null)} className="btn btn-outline">
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
              <form ref={formRef} onSubmit={submit} className="rounded-[1.5rem] border border-ink/[0.08] bg-linen p-5 sm:p-10">
                <h2 className="text-4xl">Tell us about your piece</h2>
                <p className="mt-2 text-sm text-taupe">No commitment. We'll reply with a design idea and a price.</p>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Your name *" name="name" required autoComplete="name" />
                  <Field label="Phone / WhatsApp *" name="phone" required type="tel" autoComplete="tel" placeholder="07X XXX XXXX" />
                  <Field label="Email" name="email" type="email" autoComplete="email" />
                  <Field label="City" name="city" autoComplete="address-level2" />
                  <Select label="What would you like?" name="idea" options={IDEAS} />
                  <Select label="Which room?" name="room" options={ROOMS} />
                  <Select label="Preferred layout" name="layout" options={['Not sure yet', ...layouts.map((l) => l.name)]} />
                  <Field label="Budget (optional)" name="budget" placeholder="e.g. Rs 15,000" />
                  <Field label="Wall width (inches or cm)" name="wallWidth" placeholder="e.g. 90 in" />
                  <Field label="Wall height (inches or cm)" name="wallHeight" placeholder="e.g. 60 in" />
                </div>

                <label className="label mt-6">Reference photo</label>
                {preview ? (
                  <div className="relative inline-block">
                    <img src={preview} alt="Your upload" className="max-h-56 rounded-xl" />
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null)
                        setPreview('')
                      }}
                      className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-ink text-white"
                      aria-label="Remove photo"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/15 bg-white/50 px-6 py-10 text-center transition hover:border-gold"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      pick(e.dataTransfer.files[0])
                    }}
                  >
                    <ImagePlus className="size-8 text-gold" strokeWidth={1.3} />
                    <span className="text-sm">
                      <span className="font-medium text-ink">Click to upload</span> <span className="text-taupe">or drag a photo here</span>
                    </span>
                    <span className="text-xs text-stone">JPG, PNG or WebP photo</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
                  </label>
                )}

                <label className="label mt-6" htmlFor="message">
                  Describe your idea
                </label>
                <textarea id="message" name="message" rows={5} className="field" placeholder="Colours, mood, who or what should be in it, any text to include…" />

                <button disabled={busy} className="btn btn-gold mt-8 w-full sm:w-auto">
                  {busy ? <Spinner className="size-4" /> : null} Send my request
                </button>
              </form>
            )}
          </Reveal>

          <Reveal delay={0.1} className="space-y-6">
            <div className="overflow-hidden rounded-[1.5rem]">
              <img src="/art/052-room-sm.webp" alt="Golden Blossom Tree, a three-panel artwork above a sofa" className="aspect-[16/10] w-full object-cover lg:aspect-[4/5]" loading="lazy" />
            </div>
            <div className="rounded-[1.5rem] bg-espresso p-7 text-ivory">
              <p className="script text-gold text-4xl">Prefer to chat?</p>
              <p className="mt-2 text-sm text-ivory/70">Send your photo straight to our designers on WhatsApp and we'll guide you through sizes and options.</p>
              {settings?.whatsapp ? (
                <a href={whatsappLink(settings.whatsapp, 'Hi Sunview! I would like a custom wall art piece.')} target="_blank" rel="noreferrer" className="btn btn-gold mt-6 w-full">
                  <WhatsAppIcon className="size-4" /> WhatsApp us
                </a>
              ) : (
                <Link to="/contact" className="btn btn-gold mt-6 w-full">
                  Contact us
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </>
  )
}

export function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} className="field" {...rest} />
    </label>
  )
}

function Select({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select name={name} className="field">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}
