import { useEffect } from 'react'

/**
 * Mounts a Three.js scene on `canvasRef`. Three (and the scene module) are imported lazily so they never block
 * first paint; `onError` fires if WebGL or the import is unavailable so the caller can show a fallback.
 * `loadScene` must be a stable function returning a promise of `{ create }`-style module, e.g.
 * `() => import('../lib/ringsScene.js').then((m) => m.createRingsScene)`.
 */
export function useThreeScene(canvasRef, loadScene, onError) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let disposed = false
    let dispose = () => {}

    ;(async () => {
      try {
        const [THREE, env, create] = await Promise.all([
          import('three'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
          loadScene(),
        ])
        if (disposed) return
        dispose = create({ THREE, RoomEnvironment: env.RoomEnvironment }, canvas)
      } catch (err) {
        if (!disposed) onError?.(err)
      }
    })()

    return () => { disposed = true; dispose() }
  }, [canvasRef, loadScene, onError])
}
