import { tech } from '../../data/contentData.js'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function TechStackSection() {
  return (
    <section className="section bg-muted">
      <div className="container-page">
        <SectionHeading eyebrow={tech.eyebrow} title={tech.title} aside={tech.aside} />
        <RevealGroup as="ul" gap={0.03} className="mt-[38px] grid grid-cols-2 border-l border-t border-border bg-white sm:grid-cols-3 lg:grid-cols-5">
          {tech.items.map((t) => (
            <RevealItem as="li" key={t} className="flex h-[85px] items-center gap-4 border-b border-r border-border pl-[70px] pr-5 font-display text-[15px] font-semibold text-ink">
              {t}
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-5 text-[13px] leading-[23px] text-muted-foreground">{tech.note}</p>
      </div>
    </section>
  )
}
