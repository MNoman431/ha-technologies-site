import { useCallback, useRef, useState } from 'react'
import { useRingsScene } from '../../hooks/useRingsScene.js'
import RingsGraphic from './RingsGraphic.jsx'

/**
 * Concentric 3D rings + centre sphere (Three.js). Falls back to the flat SVG rings if WebGL is unavailable.
 */
export default function RingsVisual({ className = '' }) {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const onError = useCallback(() => setFailed(true), [])
  useRingsScene(canvasRef, onError)

  return (
    <div className={`relative aspect-square ${className}`}>
      {failed ? (
        <RingsGraphic className="absolute inset-0 h-full w-full" />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
      )}
    </div>
  )
}
