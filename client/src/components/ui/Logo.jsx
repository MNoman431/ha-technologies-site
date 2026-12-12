/** Wordmark: HA monogram + TECHNOLOGIES. Swap the SVG for the official asset when available. */
export default function Logo({ dark = false }) {
  const stroke = dark ? '#fff' : 'oklch(35% 0.06 188)'
  return (
    <a href="#home" aria-label="HA Technologies home" className="flex items-center gap-3">
      <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="42" height="42" stroke={stroke} strokeWidth="4" />
        <path d="M13 12v22M25 12v22M13 22h12M25 34V20l8 8" stroke="oklch(49% 0.075 188)" strokeWidth="4" strokeLinecap="square" />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-[26px] font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>TECHNOLOGIES</span>
        <span className={`mt-1 block text-[7.5px] font-semibold uppercase tracking-wide ${dark ? 'text-ink-muted' : 'text-foreground'}`}>
          We empower your business to the next level
        </span>
      </span>
    </a>
  )
}
