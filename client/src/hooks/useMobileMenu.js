import { useCallback, useEffect, useState } from 'react'

const DESKTOP = '(min-width: 1024px)'

/** Open/close state for the mobile nav; closes on Escape or when the viewport grows to desktop, and locks body scroll. */
export function useMobileMenu() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((v) => !v), [])

  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia(DESKTOP)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onChange = (e) => e.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onChange)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onChange)
      document.body.style.overflow = ''
    }
  }, [open])

  return { open, close, toggle }
}
