import type { ReactNode } from 'react'
import Reveal from './Reveal'

interface Props {
  eyebrow?: string
  title: ReactNode
  script?: string
  text?: ReactNode
  align?: 'left' | 'center'
  light?: boolean
  className?: string
}

/** Serif title with an optional script word, echoing the Sunview collection posters. */
export default function SectionHeading({ eyebrow, title, script, text, align = 'center', light, className = '' }: Props) {
  const center = align === 'center'
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-2xl ${className}`}>
      {eyebrow && <p className={`eyebrow ${light ? '!text-gold-light' : ''}`}>{eyebrow}</p>}
      <h2 className={`mt-4 text-[2.3rem] leading-[1.02] sm:text-6xl ${light ? 'text-ivory' : 'text-ink'}`}>
        {title}
        {script && (
          <>
            {' '}
            <span className="script text-gold inline-block pr-1 leading-none">{script}</span>
          </>
        )}
      </h2>
      {text && <p className={`mt-5 text-[1.05rem] leading-relaxed ${light ? 'text-ivory/70' : 'text-taupe'} ${center ? 'mx-auto max-w-xl' : ''}`}>{text}</p>}
    </Reveal>
  )
}
