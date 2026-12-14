import { useCallback, useEffect, useState } from 'react'

/** Counts down from `start(seconds)` to 0; `remaining > 0` means "resend not allowed yet". */
export function useResendCooldown() {
  const [remaining, setRemaining] = useState(0)
  useEffect(() => {
    if (remaining <= 0) return
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000)
    return () => clearTimeout(t)
  }, [remaining])
  const start = useCallback((seconds = 60) => setRemaining(seconds), [])
  return { remaining, start }
}
