import { industries } from '../../data/contentData.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function IndustriesSection() {
  return (
    <section id="industries" className="section">
      <div className="container-page">
        <SectionHeading eyebrow={industries.eyebrow} title={industries.title} aside={industries.aside} />
        <RevealGroup as="ul" gap={0.06} className="mt-[38px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {industries.items.map((i) => (
            <RevealItem as="li" key={i} className="border-b border-border">
              <a href="#contact" className="flex items-start justify-between px-[25px] py-[25px] text-[17px] leading-[27px] text-ink transition hover:text-primary">
                {i}<Icon name="arrow-up-right" size={14} className="text-ink" />
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
