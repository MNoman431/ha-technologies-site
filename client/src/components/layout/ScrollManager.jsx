import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** On navigation: jump to the #hash target if there is one, otherwise to the top of the page. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // Wait a frame so the target section has mounted after a route change.
      const raf = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
      return () => cancelAnimationFrame(raf)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}
