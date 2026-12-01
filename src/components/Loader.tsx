import { SunMark } from './Logo'

export function PageLoader() {
  return (
    <div className="grid min-h-[70dvh] place-items-center">
      <SunMark className="h-10 w-14 animate-pulse" />
    </div>
  )
}

export function Spinner({ className = 'size-5' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-label="Loading" />
}
