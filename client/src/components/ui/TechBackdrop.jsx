// Decorative hero backdrop: faint grid, scanning light, pulsing circuit lines, glowing nodes.
// All motion is CSS (see .tech-* in index.css) and is switched off for prefers-reduced-motion.

// Circuit traces in a 1440×669 space, anchored right. `d` is the path, `dur`/`delay` stagger the pulses.
const TRACES = [
  { d: 'M820 0V60H1010L1060 110H1230L1300 40H1440', dur: 6.4, delay: 0, alt: false },
  { d: 'M1360 0V150L1300 210V400L1330 430V669', dur: 7.8, delay: 1.2, alt: true },
  { d: 'M600 669V610H900L960 550H1180', dur: 9.2, delay: 0.6, alt: false },
  { d: 'M1440 330H1380L1350 360V520', dur: 5, delay: 2.4, alt: true },
  { d: 'M700 0V40H860', dur: 5, delay: 3, alt: false },
]
// Glowing nodes [x, y, radius]
const NODES = [[1010, 60, 6], [1300, 40, 8], [1300, 210, 5], [1330, 430, 9], [960, 550, 6], [1180, 550, 5], [860, 40, 5]]

export default function TechBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="tech-grid absolute inset-0" />
      <div className="tech-backdrop-scan absolute inset-y-0 left-0 w-1/3" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 669" preserveAspectRatio="xMaxYMid slice" fill="none">
        {TRACES.map((t) => (
          <g key={t.d}>
            <path d={t.d} stroke="white" strokeOpacity="0.1" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path
              d={t.d}
              pathLength="1000"
              className={`tech-pulse ${t.alt ? 'is-alt' : ''}`}
              style={{ animationDuration: `${t.dur}s`, animationDelay: `${t.delay}s` }}
              stroke="oklch(76% 0.09 185)"
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
        {NODES.map(([x, y, r], i) => (
          <g key={`${x}-${y}`} className="tech-node-wrap">
            <circle cx={x} cy={y} r={r} stroke="white" strokeOpacity="0.25" fill="oklch(12% 0.008 255)" vectorEffect="non-scaling-stroke" />
            <circle cx={x} cy={y} r={r * 0.4} className="tech-node-glow" style={{ animationDelay: `${(i * 0.45) % 3.2}s` }} fill="oklch(80% 0.1 185)" />
          </g>
        ))}
      </svg>
    </div>
  )
}
