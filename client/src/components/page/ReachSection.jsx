import { clientsPage } from '../../data/pagesData.js'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'

/** "Delivered across 9 countries" — country chips plus two paragraphs. */
export default function ReachSection() {
  const { reach } = clientsPage
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={reach.eyebrow} title={reach.title} aside={reach.paragraphs[0]} />
        <Reveal className="mt-10 grid gap-8 md:grid-cols-[1fr_360px] md:gap-16">
          <ul className="flex flex-wrap gap-2.5">
            {reach.countries.map((c) => (
              <li key={c} className="rounded-sm border border-border px-4 py-2 text-sm font-semibold text-ink">{c}</li>
            ))}
          </ul>
          <p className="leading-7 text-muted-foreground">{reach.paragraphs[1]}</p>
        </Reveal>
      </div>
    </section>
  )
}
