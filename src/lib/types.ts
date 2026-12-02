export type Shape = 'single' | 'double' | 'triple' | 'grid4' | 'five' | 'stack3' | 'column4' | 'grid9'
export type Measure = 'overall' | 'panel'

export interface Size {
  w: number
  h: number
  price: number | null
}

export interface Layout {
  id: number
  slug: string
  name: string
  shape: Shape
  measure: Measure
  sizes: Size[]
  active: boolean
  sort: number
}

/** A layout an artwork is offered in, and which of that layout's sizes ([w, h] in inches). */
export interface ArtOption {
  layout: number
  sizes: [number, number][]
}

export interface Collection {
  id: number
  slug: string
  name: string
  tagline: string
  description: string
  styles: string[]
  cover: string
  sort: number
  count?: number
}

export interface Artwork {
  id: number
  slug: string
  code: string
  title: string
  collection_id: number | null
  collection_slug?: string | null
  collection_name?: string | null
  description: string
  images: string[]
  layout_id: number | null
  /** Layouts and sizes offered for this piece. Empty = every layout and size. */
  options: ArtOption[]
  featured: boolean
  badge: string
  published: boolean
  sort: number
  created_at: string
  updated_at: string
}

export interface Settings {
  businessName: string
  tagline: string
  intro: string
  phone: string
  whatsapp: string
  email: string
  address: string
  hours: string
  facebook: string
  instagram: string
  tiktok: string
  announcement: string
  deliveryNote: string
  paymentNote: string
}

export interface OrderItem {
  artworkId: number
  slug: string
  code: string
  title: string
  image: string
  layout: string
  size: string
  price: number | null
  qty: number
}

export type RequestType = 'order' | 'custom' | 'contact'
export type RequestStatus = 'new' | 'contacted' | 'confirmed' | 'completed' | 'cancelled'

export interface SiteRequest {
  id: number
  ref: string
  type: RequestType
  status: RequestStatus
  name: string
  phone: string
  email: string
  city: string
  address: string
  message: string
  details: Record<string, string>
  items: OrderItem[]
  total: number | null
  image: string
  admin_note: string
  created_at: string
  updated_at: string
}
