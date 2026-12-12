import Reveal from '../ui/Reveal.jsx'

/** "The short answer": heading on the left, the answer paragraph(s) on the right. */
export default function ServiceSummary({ eyebrow, title, paragraphs = [], subtitle, tone = 'white' }) {
  return (
    <section className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <Reveal className="container-page grid items-start gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
          <h2 className="text-[28px] font-semibold leading-[1.25] text-ink sm:text-4xl md:text-[40px] md:leading-[50px]">{title}</h2>
          {subtitle && <p className="mt-4 text-lg font-semibold text-ink">{subtitle}</p>}
        </div>
        <div className="space-y-5 text-[17px] leading-8 text-muted-foreground">
          {paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
      </Reveal>
    </section>
  )
}
