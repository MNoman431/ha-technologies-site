import { useId } from 'react'

/**
 * Three staggered rows of isometric teal cubes with thin connecting lines (team section visual).
 * Pure SVG + CSS keyframes (see "Cubes graphic" in index.css): each row drifts sideways in its own direction, and a light pulse
 * travels across the middle row, brightening the cubes next to it. Decorative only; motion stops under prefers-reduced-motion.
 */
const S = 34            // half the cube width; a cube is 2S wide and 2S tall
const STEP = 96         // distance between cube origins in a row
const COUNT = 5
const W = 560
const PULSE_SECONDS = 5.2

// Shades from the brand teal ramp: [top, left, right]. The middle row is lighter so it reads as the lit row.
const SHADES = {
  dim: ['#2AA69A', '#1A7F73', '#0F5C52'],
  lit: ['#5BC4B8', '#2AA69A', '#1A7F73'],
}

const ROWS = [
  { id: 'a', y: 24, x0: 20, shade: SHADES.dim },
  { id: 'b', y: 134, x0: 68, shade: SHADES.lit, lit: true },
  { id: 'c', y: 244, x0: 20, shade: SHADES.dim },
]

const faces = (x, y) => ({
  top: `${x + S},${y} ${x + 2 * S},${y + S / 2} ${x + S},${y + S} ${x},${y + S / 2}`,
  left: `${x},${y + S / 2} ${x + S},${y + S} ${x + S},${y + 2 * S} ${x},${y + 1.5 * S}`,
  right: `${x + 2 * S},${y + S / 2} ${x + S},${y + S} ${x + S},${y + 2 * S} ${x + 2 * S},${y + 1.5 * S}`,
})

/** Cube centre x of the lit row's pulse, as a 0..1 position across the graphic: sets when the glow reaches a cube. */
const phase = (x) => ((x + S) / W) * PULSE_SECONDS

function Cube({ x, y, shade, glow }) {
  const f = faces(x, y)
  // glow = { peak, delay }: a cyan-white copy of the cube whose opacity pulses when the light passes.
  return (
    <g>
      <polygon points={f.top} fill={shade[0]} />
      <polygon points={f.left} fill={shade[1]} />
      <polygon points={f.right} fill={shade[2]} />
      {glow && (
        <g className="cubes-glow" style={{ '--peak': glow.peak, '--delay': `${glow.delay}s`, '--cycle': `${PULSE_SECONDS}s` }}>
          <polygon points={f.top} fill="#eafffc" />
          <polygon points={f.left} fill="#8ef0e4" />
          <polygon points={f.right} fill="#4fd6c8" />
        </g>
      )}
    </g>
  )
}

export default function CubesGraphic({ className = '' }) {
  const fade = useId()
  const lit = ROWS.find((r) => r.lit)
  const litXs = Array.from({ length: COUNT }, (_, i) => lit.x0 + i * STEP)

  return (
    <svg viewBox={`0 0 ${W} 350`} role="presentation" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#2AA69A" stopOpacity="0" />
          <stop offset="0.12" stopColor="#2AA69A" stopOpacity="0.55" />
          <stop offset="0.88" stopColor="#2AA69A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#2AA69A" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Thin lines behind the rows; they stay put while the cubes drift over them. */}
      {ROWS.map((r) => (
        <line key={r.id} x1="0" x2={W} y1={r.y + S} y2={r.y + S} stroke={`url(#${fade})`} strokeWidth="1" />
      ))}
      <line className="cubes-line-pulse" x1="0" x2={W} y1={lit.y + S} y2={lit.y + S} stroke="#9ff3ea" strokeWidth="1.5" strokeLinecap="round" pathLength="100" />

      {ROWS.map((r) => (
        <g key={r.id} className={`cubes-row cubes-row-${r.id}`}>
          {Array.from({ length: COUNT }, (_, i) => {
            const x = r.x0 + i * STEP
            let glow = null
            if (r.lit) {
              glow = { peak: 0.85, delay: phase(x) }
            } else {
              // Neighbouring rows pick up a softer glow from the nearest lit cube.
              const nearest = litXs.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
              glow = { peak: 0.3, delay: phase(nearest) + 0.15 }
            }
            return <Cube key={i} x={x} y={r.y} shade={r.shade} glow={glow} />
          })}
        </g>
      ))}
    </svg>
  )
}
