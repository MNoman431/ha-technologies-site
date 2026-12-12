import { useId, useMemo } from 'react'

// Trefoil knot polyline — a lightweight SVG stand-in for the site's 3D hero object.
function trefoilPath(scale, cx, cy) {
  const pts = []
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * Math.PI * 2
    pts.push([cx + scale * (Math.sin(t) + 2 * Math.sin(2 * t)), cy + scale * (Math.cos(t) - 2 * Math.cos(2 * t))])
  }
  return 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
}

/** Decorative teal knot. `light` = pale mint (used on the creative band). */
export default function KnotGraphic({ light = false, orbit = true, className = '' }) {
  const id = useId()
  const d = useMemo(() => trefoilPath(62, 250, 250), [])
  const [a, b] = light ? ['oklch(95% 0.06 180)', 'oklch(78% 0.1 185)'] : ['oklch(80% 0.09 185)', 'oklch(38% 0.07 190)']
  return (
    <svg viewBox="0 0 500 500" role="img" aria-label="" className={className} focusable="false">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <filter id={`${id}-b`}><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <path d={d} fill="none" stroke={b} strokeWidth="64" strokeLinejoin="round" opacity=".35" filter={`url(#${id}-b)`} />
      <path d={d} fill="none" stroke={`url(#${id}-g)`} strokeWidth="46" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="white" strokeWidth="9" strokeLinejoin="round" opacity=".35" transform="translate(-7 -7)" />
      {orbit && <ellipse cx="250" cy="260" rx="215" ry="110" fill="none" stroke={a} strokeWidth="2" opacity=".6" transform="rotate(-18 250 260)" />}
    </svg>
  )
}
