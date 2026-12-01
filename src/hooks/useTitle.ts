import { useEffect } from 'react'

const BRAND = 'Sunview Wall Arts Gallery'

/** Updates the tab title when navigating inside the app (the server sets it on first load). */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${BRAND}` : `${BRAND} | Art that transforms spaces.`
  }, [title])
}
