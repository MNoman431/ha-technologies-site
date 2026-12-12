import { useEffect, useState } from 'react'

/** Runs an async loader once; keeps `initial` on screen if it fails. */
export function useAsyncData(loader, initial = null) {
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    loader()
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [loader])

  return { data, loading, error }
}
