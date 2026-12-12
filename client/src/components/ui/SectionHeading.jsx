import Reveal from './Reveal.jsx'

/**
 * Eyebrow + two-line title on the left, optional `aside` paragraph (and actions) on the right —
 * the heading pattern used across the site. `\n` in `title` becomes a line break.
 * tone: 'light' | 'dark'
 */
export default function SectionHeading({ eyebrow, title, aside, children, tone = 'light', as: Tag = 'h2', className = '', titleClass = 'font-semibold text-[28px] leading-[1.25] sm:text-4xl md:text-[40px] md:leading-[50px]' }) {
  const dark = tone === 'dark'
  return (
    <Reveal className={`grid items-end gap-6 md:grid-cols-[1fr_360px] md:gap-16 ${className}`}>
      <div>
        {eyebrow && <p className={`eyebrow ${dark ? 'text-teal' : 'text-primary'}`}>{eyebrow}</p>}
        <Tag className={`whitespace-pre-line ${titleClass} ${dark ? 'text-white' : 'text-ink'}`}>
          {title}
        </Tag>
      </div>
      {(aside || children) && (
        <div>
          {aside && <p className={`whitespace-pre-line leading-7 ${dark ? 'text-ink-muted' : 'text-muted-foreground'}`}>{aside}</p>}
          {children && <div className="mt-4">{children}</div>}
        </div>
      )}
    </Reveal>
  )
}
