import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { SiteProvider } from './lib/site'
import { CartProvider } from './lib/cart'
import PublicLayout from './components/PublicLayout'
import { PageLoader } from './components/Loader'
import Home from './pages/Home'

const Gallery = lazy(() => import('./pages/Gallery'))
const Collections = lazy(() => import('./pages/Collections'))
const CollectionDetail = lazy(() => import('./pages/CollectionDetail'))
const ArtworkPage = lazy(() => import('./pages/ArtworkPage'))
const Sizes = lazy(() => import('./pages/Sizes'))
const Custom = lazy(() => import('./pages/Custom'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Checkout = lazy(() => import('./pages/Checkout'))
const NotFound = lazy(() => import('./pages/NotFound'))

const AdminRoot = lazy(() => import('./admin/AdminRoot'))
const AdminDashboard = lazy(() => import('./admin/Dashboard'))
const AdminArtworks = lazy(() => import('./admin/Artworks'))
const AdminArtworkEdit = lazy(() => import('./admin/ArtworkEdit'))
const AdminCollections = lazy(() => import('./admin/Collections'))
const AdminLayouts = lazy(() => import('./admin/Layouts'))
const AdminRequests = lazy(() => import('./admin/Requests'))
const AdminSettings = lazy(() => import('./admin/Settings'))
const AdminVisitors = lazy(() => import('./admin/Visitors'))

const s = (el: ReactNode) => <Suspense fallback={<PageLoader />}>{el}</Suspense>

const router = createBrowserRouter([
  {
    element: (
      <SiteProvider>
        <CartProvider>
          <PublicLayout />
        </CartProvider>
      </SiteProvider>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: 'gallery', element: s(<Gallery />) },
      { path: 'collections', element: s(<Collections />) },
      { path: 'collections/:slug', element: s(<CollectionDetail />) },
      { path: 'artwork/:slug', element: s(<ArtworkPage />) },
      { path: 'sizes', element: s(<Sizes />) },
      { path: 'custom', element: s(<Custom />) },
      { path: 'about', element: s(<About />) },
      { path: 'contact', element: s(<Contact />) },
      { path: 'checkout', element: s(<Checkout />) },
      { path: '*', element: s(<NotFound />) },
    ],
  },
  {
    path: 'admin',
    element: s(<AdminRoot />),
    children: [
      { index: true, element: s(<AdminDashboard />) },
      { path: 'artworks', element: s(<AdminArtworks />) },
      { path: 'artworks/new', element: s(<AdminArtworkEdit />) },
      { path: 'artworks/:id', element: s(<AdminArtworkEdit />) },
      { path: 'collections', element: s(<AdminCollections />) },
      { path: 'sizes', element: s(<AdminLayouts />) },
      { path: 'requests', element: s(<AdminRequests />) },
      { path: 'visitors', element: s(<AdminVisitors />) },
      { path: 'settings', element: s(<AdminSettings />) },
    ],
  },
])

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: 'Jost Variable, sans-serif' } }} />
    </>
  )
}
