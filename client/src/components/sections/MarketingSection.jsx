import { marketing } from '../../data/contentData.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import RingsGraphic from '../ui/RingsGraphic.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function MarketingSection() {
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={marketing.eyebrow} title={marketing.title} aside={marketing.aside} />
        <div className="mt-[38px] grid items-center gap-10 lg:grid-cols-[1fr_636px] lg:gap-16">
          <Reveal className="flex flex-col items-center">
            <RingsGraphic className="h-auto w-full max-w-[420px]" />
            <p className="mt-8 text-xs uppercase text-muted-foreground">{marketing.tagline}</p>
          </Reveal>
          <RevealGroup as="ol">
            {marketing.cards.map((c) => (
              <RevealItem as="li" key={c.number} className="border-b border-border py-8 first:pt-0">
                <div className="flex items-center gap-4 text-xs text-primary">
                  <span>{c.number}</span>
                  <Icon name={c.icon} size={20} />
                  <Icon name="arrow-up-right" size={14} className="ml-auto text-ink" />
                </div>
                <h3 className="mt-5 text-[26px] font-normal leading-9 text-ink">{c.title}</h3>
                <p className="mt-3 max-w-[560px] leading-7 text-muted-foreground">{c.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
        <div className="mt-8 flex flex-col items-start justify-between gap-6 border-t border-border pt-8 md:flex-row md:items-center">
          <p className="text-muted-foreground">{marketing.closing}</p>
          <Button as="a" href="#quotation" className="!min-h-9 !px-4">{marketing.cta}</Button>
        </div>
      </div>
    </section>
  )
}
