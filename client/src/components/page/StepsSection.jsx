import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

/** Numbered step/timeline columns (history timeline, careers process, case-study method). */
export default function StepsSection({ eyebrow, title, aside, steps, tone = 'white', id }) {
  return (
    <section id={id} className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title} aside={aside} />
        <RevealGroup as="ol" className="mt-[58px] grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <RevealItem as="li" key={s.title} className="border-t-2 border-primary pt-6">
              <span className="text-xs font-bold text-primary">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-6 text-[22px] font-normal leading-8 text-ink">{s.title}</h3>
              <p className="mt-3 leading-7 text-muted-foreground">{s.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
