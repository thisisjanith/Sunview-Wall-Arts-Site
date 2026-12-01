import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface CartItem {
  key: string
  artworkId: number
  slug: string
  title: string
  image: string
  layoutId: number
  layoutName: string
  sizeIndex: number
  sizeLabel: string
  price: number | null
  qty: number
}

interface CartValue {
  items: CartItem[]
  count: number
  total: number
  hasOnRequest: boolean
  open: boolean
  setOpen: (v: boolean) => void
  add: (item: Omit<CartItem, 'key' | 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

const CartContext = createContext<CartValue | null>(null)
const STORAGE_KEY = 'sunview-cart-v1'

function load(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Keep several tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && setItems(load())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback((item: Omit<CartItem, 'key' | 'qty'>, qty = 1) => {
    const key = `${item.artworkId}-${item.layoutId}-${item.sizeIndex}`
    setItems((prev) => {
      const found = prev.find((i) => i.key === key)
      if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(20, i.qty + qty) } : i))
      return [...prev, { ...item, key, qty }]
    })
  }, [])
  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)))
  }, [])
  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0)
    const total = items.reduce((n, i) => n + (i.price ?? 0) * i.qty, 0)
    const hasOnRequest = items.some((i) => i.price == null)
    return { items, count, total, hasOnRequest, open, setOpen, add, setQty, remove, clear }
  }, [items, open, add, setQty, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
