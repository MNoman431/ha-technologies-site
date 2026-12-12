/** Decorative concentric teal rings (marketing section visual). Purely presentational. */
const RINGS = [
  { rx: 170, ry: 142, w: 15, from: '#1f9d8d', to: '#0c5f56' },
  { rx: 148, ry: 122, w: 11, from: '#bfd8d4', to: '#5e8f89' },
  { rx: 122, ry: 100, w: 12, from: '#1f9d8d', to: '#0c5f56' },
  { rx: 98, ry: 80, w: 9, from: '#a9c9c4', to: '#4f857e' },
  { rx: 76, ry: 62, w: 12, from: '#2bb3a1', to: '#0f6b61' },
  { rx: 52, ry: 42, w: 8, from: '#7fd3c6', to: '#2a8c80' },
]

export default function RingsGraphic({ className = '' }) {
  return (
    <svg viewBox="-200 -200 400 400" role="presentation" aria-hidden="true" className={className}>
      <defs>
        {RINGS.map((r, i) => (
          <linearGradient key={i} id={`ring-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={r.from} />
            <stop offset="1" stopColor={r.to} />
          </linearGradient>
        ))}
        <radialGradient id="ring-core" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#e3fbf6" />
          <stop offset="1" stopColor="#7fd3c6" />
        </radialGradient>
      </defs>
      <g transform="rotate(-38)">
        {RINGS.map((r, i) => (
          <ellipse key={i} cx="0" cy="0" rx={r.rx} ry={r.ry} fill="none" stroke={`url(#ring-${i})`} strokeWidth={r.w} />
        ))}
        <circle cx="0" cy="0" r="30" fill="url(#ring-core)" />
      </g>
    </svg>
  )
}
