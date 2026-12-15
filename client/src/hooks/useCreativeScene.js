import { useThreeScene } from './useThreeScene.js'

const loadCreative = () => import('../lib/creativeScene.js').then((m) => m.createCreativeScene)

/** Creative-band knot scene (Three.js, lazy-loaded). `onError` fires if WebGL is unavailable. */
export function useCreativeScene(canvasRef, onError) {
  useThreeScene(canvasRef, loadCreative, onError)
}
