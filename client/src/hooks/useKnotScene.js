import { useEffect } from 'react'

/**
 * Mounts the Three.js knot scene on `canvasRef`. Three is imported lazily so it never blocks first paint;
 * `onError` fires if WebGL or the import is unavailable so the caller can show a fallback.
 */
export function useKnotScene(canvasRef, onError) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let disposed = false
    let dispose = () => {}

    ;(async () => {
      try {
        const [THREE, env, { createKnotScene }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
          import('../lib/knotScene.js'),
        ])
        if (disposed) return
        dispose = createKnotScene({ THREE, RoomEnvironment: env.RoomEnvironment }, canvas)
      } catch (err) {
        if (!disposed) onError?.(err)
      }
    })()

    return () => { disposed = true; dispose() }
  }, [canvasRef, onError])
}
