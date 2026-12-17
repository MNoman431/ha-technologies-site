/**
 * One partner mark in the affiliations marquee. If `logo` (a path under /public/logos/) is set, that file is shown;
 * otherwise a monochrome text badge is drawn, so the strip never has a broken image. Badges are simple recreations, not the
 * official artwork: replace them with the real files when you have them.
 */
const BADGES = {
  aws: () => (
    <span className="flex flex-col items-start leading-none">
      <span className="flex items-end gap-1">
        <span className="font-display text-[26px] font-bold lowercase tracking-tight">aws</span>
        <svg viewBox="0 0 28 8" className="mb-0.5 h-2 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M2 2c6 5 17 5 23 0M21 1.5l4 .5-1 3.5" /></svg>
      </span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em]">Partner Network</span>
    </span>
  ),
  google: () => (
    <span className="flex flex-col items-start leading-none">
      <span className="font-display text-[24px] font-medium tracking-tight">Google</span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em]">Partner</span>
    </span>
  ),
  meta: () => (
    <span className="flex items-center gap-2.5 leading-none">
      <svg viewBox="0 0 40 20" className="h-6 w-12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true"><path d="M20 10C16 3 12 2 8.5 2 4.5 2 2 6 2 10s2.5 8 6.5 8c3.5 0 7.500-1 11.500-8 4 7 8 8 11.500 8 4 0 6.500-4 6.500-8s-2.500-8-6.500-8C28 2 24 3 20 10Z" /></svg>
      <span className="flex flex-col">
        <span className="font-display text-[22px] font-semibold tracking-tight">Meta</span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em]">Business Partner</span>
      </span>
    </span>
  ),
  microsoft: () => (
    <span className="flex items-center gap-2.5 leading-none">
      <svg viewBox="0 0 22 22" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M0 0h10v10H0zM12 0h10v10H12zM0 12h10v10H0zM12 12h10v10H12z" /></svg>
      <span className="flex flex-col">
        <span className="font-display text-[20px] font-semibold tracking-tight">Microsoft</span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em]">Solutions Partner</span>
      </span>
    </span>
  ),
  pasha: () => (
    <span className="flex flex-col items-start leading-none">
      <span className="font-display text-[26px] font-bold tracking-tight">P@SHA</span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em]">Pakistan IT Industry Association</span>
    </span>
  ),
  pseb: () => (
    <span className="flex flex-col items-start leading-none">
      <span className="font-display text-[26px] font-bold tracking-[0.08em]">PSEB</span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em]">Pakistan Software Export Board</span>
    </span>
  ),
}

export default function PartnerLogo({ name, badge, logo }) {
  const Badge = BADGES[badge]
  return (
    <span className="flex h-14 items-center text-foreground">
      {logo ? <img src={logo} alt={name} loading="lazy" className="h-10 w-auto max-w-[200px] object-contain" /> : Badge ? <><Badge /><span className="sr-only">{name}</span></> : <span className="font-display text-lg font-semibold">{name}</span>}
    </span>
  )
}
