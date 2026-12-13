import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'

/** Wraps a page that needs a signed-in user; sends everyone else to /login and back afterwards. */
export default function RequireAuth({ children }) {
  const { isAuthenticated, ready, signedOut } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" aria-label="Loading" />
  if (!isAuthenticated && signedOut) return <Navigate to="/" replace /> // they just chose to log out
  if (!isAuthenticated) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  return children
}

/** Keeps signed-in users away from /login and /signup: they go to ?next if given, otherwise the landing page. */
export function GuestOnly({ children }) {
  const { isAuthenticated, ready } = useAuth()
  const next = new URLSearchParams(useLocation().search).get('next')
  if (ready && isAuthenticated) return <Navigate to={next?.startsWith('/') && !next.startsWith('//') ? next : '/'} replace />
  return children
}
