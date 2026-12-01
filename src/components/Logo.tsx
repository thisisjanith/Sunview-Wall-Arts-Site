export function SunMark({ className = '' }: { className?: string }) {
  // A sun rising over the horizon: the "sun view"
  return (
    <svg viewBox="0 0 48 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="sv-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d8b878" />
          <stop offset="0.55" stopColor="#b48a49" />
          <stop offset="1" stopColor="#8b6630" />
        </linearGradient>
      </defs>
      <path d="M12 26a12 12 0 0 1 24 0Z" fill="url(#sv-gold)" />
      <g stroke="url(#sv-gold)" strokeWidth="2" strokeLinecap="round">
        <path d="M24 3v5M9.2 9.2l3.4 3.4M38.8 9.2l-3.4 3.4M3 19.5h4.5M41 19.5h4.5" />
      </g>
      <path d="M2 28.5h44" stroke="url(#sv-gold)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="40.5" cy="4.5" r="3" fill="#b8141f" />
    </svg>
  )
}

/** The Sunview wordmark from the collection posters (black on light backgrounds, white on dark). */
export default function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <img
      src={light ? '/brand/logo-light.png' : '/brand/logo-dark.png'}
      alt="Sunview Wall Art Collections"
      width={662}
      height={117}
      draggable={false}
      className={`block w-auto select-none ${compact ? 'h-7' : 'h-8 sm:h-9'}`}
    />
  )
}
