import { useEffect } from 'react'
import { useLocation } from 'react-router'
import type Lenis from 'lenis'

let lenis: Lenis | null = null
export const getLenis = () => lenis

/** Buttery smooth scrolling on the public site (skipped for reduced-motion users). */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let disposed = false
    import('lenis').then(({ default: LenisCtor }) => {
      if (disposed) return
      lenis = new LenisCtor({ lerp: 0.11, autoRaf: true, anchors: { offset: -90 } })
    })
    return () => {
      disposed = true
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

/** Jump to top (or to #hash) on navigation. */
export function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        const el = document.querySelector(hash)
        if (!el) return
        if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -90 })
        else el.scrollIntoView({ behavior: 'smooth' })
      }, 150)
      return () => clearTimeout(t)
    }
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, hash])
}

/** Pause smooth scroll while a drawer/modal is open. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    lenis?.stop()
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = prev
    }
  }, [locked])
}
