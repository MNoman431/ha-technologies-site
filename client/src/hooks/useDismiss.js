import { useEffect } from 'react'

/** While `active`, calls `onDismiss` on Escape or a pointer press outside `ref`. */
export function useDismiss(ref, active, onDismiss) {
  useEffect(() => {
    if (!active) return
    const onKey = (e) => e.key === 'Escape' && onDismiss('escape')
    const onPress = (e) => ref.current && !ref.current.contains(e.target) && onDismiss('outside')
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPress)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPress)
    }
  }, [ref, active, onDismiss])
}
