import { tech } from '../../data/contentData.js'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

const ICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons'

export default function TechStackSection() {
  return (
    <section className="section bg-muted">
      <div className="container-page">
        <SectionHeading eyebrow={tech.eyebrow} title={tech.title} aside={tech.aside} />
        <RevealGroup as="ul" gap={0.03} className="mt-[38px] grid grid-cols-2 border-l border-t border-border bg-white sm:grid-cols-3 lg:grid-cols-5">
          {tech.items.map(({ name, icon }) => (
            <RevealItem as="li" key={name} className="flex h-[85px] items-center gap-3 border-b border-r border-border pl-[30px] pr-4 font-display text-[15px] font-semibold text-ink">
              <img src={`${ICON_BASE}/${icon}.svg`} alt="" width="32" height="32" loading="lazy" decoding="async" className="h-7 w-7 shrink-0 object-contain" />
              <span>{name}</span>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-5 text-[13px] leading-[23px] text-muted-foreground">{tech.note}</p>
      </div>
    </section>
  )
}
