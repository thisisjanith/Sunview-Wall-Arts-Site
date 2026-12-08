import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/** How often an open, visible page tells the server "still here" (keeps the live count accurate). */
const PING_MS = 40_000

function send(body: Record<string, unknown>) {
  try {
    const data = JSON.stringify(body)
    // sendBeacon survives the page closing; fall back to fetch where it isn't available
    if (navigator.sendBeacon?.('/api/track', new Blob([data], { type: 'application/json' }))) return
    fetch('/api/track', { method: 'POST', body: data, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
  } catch {
    // Statistics must never break the site
  }
}

/**
 * Counts page views and who's on the site right now, for the admin Visitors page.
 * No cookies are set; the server turns each visit into an anonymous daily id.
 */
export function useVisitTracking() {
  const { pathname } = useLocation()
  const path = useRef(pathname)
  const first = useRef(true)

  // A page view on every navigation; the referring site only matters on the first one
  useEffect(() => {
    path.current = pathname
    send({ type: 'view', path: pathname, ref: first.current ? document.referrer : '' })
    first.current = false
  }, [pathname])

  // "Still here" while the tab is visible
  useEffect(() => {
    const ping = () => document.visibilityState === 'visible' && send({ type: 'ping', path: path.current })
    const timer = setInterval(ping, PING_MS)
    document.addEventListener('visibilitychange', ping)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', ping)
    }
  }, [])
}
