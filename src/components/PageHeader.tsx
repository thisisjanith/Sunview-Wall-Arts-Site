import type { ReactNode } from 'react'
import { motion } from 'motion/react'

interface Props {
  eyebrow: string
  title: ReactNode
  script?: string
  text?: ReactNode
  children?: ReactNode
  /** Shorter on phones (smaller title, no intro text) so the content below shows on the first screen. */
  compact?: boolean
}

const ease = [0.16, 1, 0.3, 1] as const

/** Header for inner pages: centred serif title on soft plaster with a gold rule. */
export default function PageHeader({ eyebrow, title, script, text, children, compact = false }: Props) {
  return (
    <header className={`relative overflow-hidden ${compact ? 'pb-5 pt-[7.5rem]' : 'pb-10 pt-32'} sm:pb-20 sm:pt-44`}>
      <div className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(216_184_120/0.28),transparent)]" />
      <div className="container-x relative text-center">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="eyebrow">
          {eyebrow}
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.08, ease }} className={`mx-auto max-w-4xl leading-[1] sm:mt-5 sm:text-7xl lg:text-[5.4rem] ${compact ? 'mt-2.5 text-[2.1rem]' : 'mt-5 text-[2.6rem]'}`}>
          {title}
          {script && (
            <>
              {' '}
              <span className="script text-gold inline-block pr-1 leading-none">{script}</span>
            </>
          )}
        </motion.h1>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, delay: 0.25, ease }} className={`rule-gold mx-auto mt-8 w-40 ${compact ? 'max-sm:hidden' : ''}`} />
        {text && (
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }} className={`mx-auto mt-7 max-w-2xl text-[1.06rem] leading-relaxed text-taupe ${compact ? 'max-sm:hidden' : ''}`}>
            {text}
          </motion.p>
        )}
        {children}
      </div>
    </header>
  )
}
