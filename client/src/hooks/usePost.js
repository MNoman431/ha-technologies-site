import { useEffect, useState } from 'react'
import { getPost } from '../services/api.js'

/** Loads one blog post. status: loading | ready | error. */
export function usePost(slug) {
  const [state, setState] = useState({ slug: null, post: null, status: 'loading' })
  useEffect(() => {
    let active = true
    getPost(slug)
      .then((post) => active && setState({ slug, post, status: 'ready' }))
      .catch(() => active && setState({ slug, post: null, status: 'error' }))
    return () => { active = false }
  }, [slug])
  return state.slug === slug ? state : { slug, post: null, status: 'loading' }
}
