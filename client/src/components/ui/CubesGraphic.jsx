/** Decorative cluster of teal isometric cubes (team section visual). Purely presentational. */
const CUBES = [
  [90, 40], [190, 10], [290, 50], [40, 130], [150, 110], [260, 140], [80, 230], [200, 220], [320, 200], [150, 320], [260, 310],
]

function Cube({ x, y, s = 52 }) {
  const h = s * 0.5
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points={`0,${h} ${s},0 ${s * 2},${h} ${s},${s}`} fill="#a9cfc8" />
      <polygon points={`0,${h} ${s},${s} ${s},${s * 2} 0,${s * 1.5}`} fill="#3c7f77" />
      <polygon points={`${s * 2},${h} ${s},${s} ${s},${s * 2} ${s * 2},${s * 1.5}`} fill="#2a6a63" />
    </g>
  )
}

export default function CubesGraphic({ className = '' }) {
  return (
    <svg viewBox="0 0 460 470" role="presentation" aria-hidden="true" className={className}>
      {CUBES.map(([x, y], i) => <Cube key={i} x={x} y={y} s={44 + ((i * 7) % 5) * 5} />)}
    </svg>
  )
}
