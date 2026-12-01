import { Link } from 'react-router'
import { useTitle } from '../hooks/useTitle'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="container-x grid min-h-[80dvh] place-items-center pt-24 text-center">
      <div>
        <p className="script text-gold text-8xl">Oops</p>
        <h1 className="mt-2 text-5xl">This wall is empty</h1>
        <p className="mt-3 text-taupe">The page you're looking for doesn't exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-dark">
            Go home
          </Link>
          <Link to="/gallery" className="btn btn-outline">
            Browse the gallery
          </Link>
        </div>
      </div>
    </div>
  )
}
