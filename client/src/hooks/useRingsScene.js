import { useThreeScene } from './useThreeScene.js'

const loadRings = () => import('../lib/ringsScene.js').then((m) => m.createRingsScene)

/** Marketing-section rings scene (Three.js, lazy-loaded). `onError` fires if WebGL is unavailable. */
export function useRingsScene(canvasRef, onError) {
  useThreeScene(canvasRef, loadRings, onError)
}
