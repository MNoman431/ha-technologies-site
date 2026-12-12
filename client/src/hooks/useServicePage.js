import { useEffect, useState } from 'react'
import { getServicePage } from '../services/api.js'

/** Loads one service page's content. status: loading | ready | error. */
export function useServicePage(slug) {
  const [state, setState] = useState({ slug: null, page: null, status: 'loading' })

  useEffect(() => {
    let active = true
    getServicePage(slug)
      .then((page) => active && setState({ slug, page, status: 'ready' }))
      .catch(() => active && setState({ slug, page: null, status: 'error' }))
    return () => { active = false }
  }, [slug])

  // Don't show the previous service while the next one loads.
  return state.slug === slug ? state : { slug, page: null, status: 'loading' }
}
