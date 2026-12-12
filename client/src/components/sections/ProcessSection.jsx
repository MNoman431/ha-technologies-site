import { process } from '../../data/contentData.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function ProcessSection() {
  return (
    <section className="section bg-ink text-on-ink">
      <div className="container-page">
        <SectionHeading tone="dark" eyebrow={process.eyebrow} title={process.title} aside={process.aside} />
        <RevealGroup as="ol" className="mt-[38px] grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {process.steps.map((s) => (
            <RevealItem as="li" key={s.number} className="border-t border-white/15 pt-6">
              <Icon name={s.icon} size={26} className="text-teal" />
              <p className="mt-1 text-sm font-bold text-teal">{s.number}</p>
              <h3 className="mt-6 text-xl font-normal leading-[30px]">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-[26.3px] text-ink-muted">{s.text}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
