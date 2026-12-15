import { useThreeScene } from './useThreeScene.js'

const loadKnot = () => import('../lib/knotScene.js').then((m) => m.createKnotScene)

/** Hero knot scene (Three.js, lazy-loaded). `onError` fires if WebGL is unavailable. */
export function useKnotScene(canvasRef, onError) {
  useThreeScene(canvasRef, loadKnot, onError)
}
