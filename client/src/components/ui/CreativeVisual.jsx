import { useCallback, useRef, useState } from 'react'
import { useCreativeScene } from '../../hooks/useCreativeScene.js'
import KnotGraphic from './KnotGraphic.jsx'

/** Mint 3D knot + thin tilted ring (Three.js). Falls back to the static SVG knot if WebGL is unavailable. */
export default function CreativeVisual({ className = '' }) {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const onError = useCallback(() => setFailed(true), [])
  useCreativeScene(canvasRef, onError)

  return (
    <div className={`relative aspect-square ${className}`}>
      {failed ? (
        <KnotGraphic light className="absolute inset-0 h-full w-full" />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
      )}
    </div>
  )
}
