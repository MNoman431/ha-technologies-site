import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useKnotScene } from '../../hooks/useKnotScene.js'
import { EASE } from '../../lib/motion.js'
import KnotGraphic from './KnotGraphic.jsx'

/**
 * Hero artwork: a real-time 3D torus knot with an orbiting ring (Three.js).
 * Falls back to the static SVG knot if WebGL is unavailable. Fades/scales in on load.
 */
export default function HeroVisual({ className = '' }) {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const onError = useCallback(() => setFailed(true), [])
  useKnotScene(canvasRef, onError)

  return (
    <motion.div
      className={`relative aspect-square ${className}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
    >
      {failed ? (
        <KnotGraphic className="absolute inset-[8%] h-[84%] w-[84%]" />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
      )}
    </motion.div>
  )
}
