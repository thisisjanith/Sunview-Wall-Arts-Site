import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api'
import type { Artwork, Collection, Layout, Settings } from './types'

interface SiteData {
  settings: Settings | null
  collections: Collection[]
  layouts: Layout[]
  artworks: Artwork[]
  loading: boolean
  error: string | null
  reload: () => void
  layoutById: (id: number | null | undefined) => Layout | undefined
}

const SiteContext = createContext<SiteData | null>(null)

/** The catalogue is small, so the public site loads it once and works from memory. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [collections, setCollections] = useState<Collection[]>([])
  const [layouts, setLayouts] = useState<Layout[]>([])
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    Promise.all([api<{ settings: Settings; collections: Collection[]; layouts: Layout[] }>('/site'), api<Artwork[]>('/artworks')])
      .then(([site, arts]) => {
        if (!alive) return
        setSettings(site.settings)
        setCollections(site.collections)
        setLayouts(site.layouts)
        setArtworks(arts)
        setError(null)
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  const layoutById = useCallback((id: number | null | undefined) => layouts.find((l) => l.id === id) ?? layouts[0], [layouts])

  const value = useMemo(
    () => ({ settings, collections, layouts, artworks, loading, error, reload, layoutById }),
    [settings, collections, layouts, artworks, loading, error, reload, layoutById],
  )
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside SiteProvider')
  return ctx
}
