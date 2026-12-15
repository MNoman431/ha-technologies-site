/** Round "HA" monogram used by the launcher and chat header. `ring` adds the teal outline; `online` adds the status dot. */
export default function ChatAvatar({ size = 40, ring = false, online = false, className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`relative grid shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#2bb39e,#0d4a42)] font-display text-[0.8em] font-bold tracking-tight text-white ${
        ring ? 'ring-2 ring-teal ring-offset-2 ring-offset-ink' : ''
      } ${className}`}
    >
      <span style={{ fontSize: size * 0.36 }}>HA</span>
      {online && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-ink bg-emerald-400" />}
    </span>
  )
}
