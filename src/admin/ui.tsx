import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { sm } from '../lib/format'
import { Spinner } from '../components/Loader'
import { useT } from './i18n'
import { prepareImage } from '../lib/resize'

/** Fetch JSON from the API with loading/error state and a reload function. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const ctrl = new AbortController()
    setLoading(true)
    api<T>(path, { signal: ctrl.signal })
      .then((d) => {
        setData(d)
        setError(null)
      })
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
      .finally(() => !ctrl.signal.aborted && setLoading(false))
    return () => ctrl.abort()
  }, [path, tick])
  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, setData, loading, error, reload }
}

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {text && <p className="mt-1.5 text-sm text-taupe">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink/[0.07] bg-white p-5 shadow-[0_1px_2px_rgb(30_25_19/0.04)] sm:p-6 ${className}`}>{children}</div>
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-stone">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-ink/15'}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[1.375rem]' : 'left-0.5'}`} />
      </button>
    </label>
  )
}

export function Loading() {
  return (
    <div className="grid h-64 place-items-center text-gold">
      <Spinner className="size-7" />
    </div>
  )
}

export function ErrorBox({ error, onRetry }: { error: string; onRetry?: () => void }) {
  const t = useT()
  return (
    <Card className="text-center">
      <p className="text-ruby">{t(error)}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-outline btn-sm mt-4">
          {t('Try again')}
        </button>
      )}
    </Card>
  )
}

/** Resize in the browser, then upload the image, its thumbnail and its link-preview JPEG. */
async function uploadFile(file: File) {
  const { image, thumb, share } = await prepareImage(file)
  const ext = image.type === 'image/webp' ? 'webp' : 'jpg'
  const form = new FormData()
  form.append('image', image, `image.${ext}`)
  form.append('thumb', thumb, `thumb.${ext}`)
  form.append('share', share, 'share.jpg')
  return (await api<{ url: string }>('/admin/upload', { form })).url
}

/** Drag-and-drop image manager: upload, reorder, remove. The first image is the main one. */
export function ImageManager({ images, onChange, max = 12, single = false }: { images: string[]; onChange: (urls: string[]) => void; max?: number; single?: boolean }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const add = async (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((f) => f.type.startsWith('image/'))
    if (!files.length) return
    const room = single ? 1 : max - images.length
    if (room <= 0) return toast.error(t('You can add up to {max} images.', { max }))
    setBusy(true)
    const urls: string[] = []
    try {
      for (const f of files.slice(0, room)) urls.push(await uploadFile(f))
    } catch (e) {
      toast.error(t((e as Error).message))
    } finally {
      // Keep whatever uploaded successfully, even if a later file failed
      if (urls.length) {
        onChange(single ? urls.slice(0, 1) : [...images, ...urls])
        toast.success(urls.length === 1 ? t('Image uploaded') : t('{n} images uploaded', { n: urls.length }))
      }
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  const move = (i: number, d: -1 | 1) => {
    const next = [...images]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }

  return (
    <div>
      {images.length > 0 && (
        <div className={`mb-3 grid gap-3 ${single ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {images.map((url, i) => (
            <div key={url} className={`group relative overflow-hidden rounded-xl border bg-cream ${i === 0 && !single ? 'border-gold ring-2 ring-gold/30' : 'border-ink/10'}`}>
              <img src={sm(url)} alt="" className={`w-full object-contain ${single ? 'max-h-64' : 'aspect-square'}`} />
              {i === 0 && !single && (
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[0.62rem] font-medium uppercase tracking-wider text-white">
                  <Star className="size-3" /> {t('Main')}
                </span>
              )}
              <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                {!single && i > 0 && (
                  <IconBtn label={t('Move earlier')} onClick={() => move(i, -1)}>
                    <ArrowUp className="size-3.5 -rotate-90" />
                  </IconBtn>
                )}
                {!single && i < images.length - 1 && (
                  <IconBtn label={t('Move later')} onClick={() => move(i, 1)}>
                    <ArrowDown className="size-3.5 -rotate-90" />
                  </IconBtn>
                )}
                <IconBtn label={t('Remove image')} danger onClick={() => onChange(images.filter((u) => u !== url))}>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </div>
          ))}
        </div>
      )}
      {(single ? images.length === 0 : images.length < max) && (
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            add(e.dataTransfer.files)
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${drag ? 'border-gold bg-gold/5' : 'border-ink/15 hover:border-gold'}`}
        >
          {busy ? <Spinner className="size-7 text-gold" /> : <ImagePlus className="size-7 text-gold" strokeWidth={1.4} />}
          <span className="text-sm">
            <span className="font-medium">{busy ? t('Uploading…') : t('Click to upload')}</span> {!busy && <span className="text-taupe">{t('or drag images here')}</span>}
          </span>
          <span className="text-xs text-stone">{t('JPG, PNG or WebP. Large photos are resized automatically.')}</span>
          <input ref={input} type="file" accept="image/*" multiple={!single} className="sr-only" disabled={busy} onChange={(e) => add(e.target.files)} />
        </label>
      )}
      {!single && images.length > 1 && <p className="mt-2 text-xs text-stone">{t('The main image is shown in the gallery. Tip: add a room photo as the second image; it appears when customers hover.')}</p>}
    </div>
  )
}

function IconBtn({ children, label, onClick, danger }: { children: ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`grid size-7 place-items-center rounded-full bg-white/95 shadow ${danger ? 'text-ruby' : 'text-ink'} hover:scale-105`}>
      {children}
    </button>
  )
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const t = useT()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-night/50 backdrop-blur-[2px] sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-[#fbf9f5] shadow-2xl sm:rounded-3xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`} role="dialog" aria-label={title}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/[0.07] bg-[#fbf9f5]/95 px-6 py-4 backdrop-blur">
          <h2 className="text-3xl">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full text-xl hover:bg-ink/5" aria-label={t('Close')}>
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export const STATUS_STYLE: Record<string, string> = {
  new: 'bg-ruby/10 text-ruby',
  contacted: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-ink/10 text-taupe',
}
