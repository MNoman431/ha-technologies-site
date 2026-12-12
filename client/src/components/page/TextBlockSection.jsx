import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'

/** Heading on the left, one or more paragraphs on the right. `tone="muted"` adds the grey band. */
export default function TextBlockSection({ eyebrow, title, paragraphs = [], note, tone = 'white', children }) {
  return (
    <section className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title} aside={paragraphs[0]} />
        {(paragraphs.length > 1 || note || children) && (
          <Reveal className="mt-10 max-w-[760px] space-y-5 leading-7 text-muted-foreground">
            {paragraphs.slice(1).map((p) => <p key={p}>{p}</p>)}
            {note && <p className="font-semibold text-ink">{note}</p>}
            {children}
          </Reveal>
        )}
      </div>
    </section>
  )
}
