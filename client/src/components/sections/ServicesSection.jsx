import { servicesIntro } from '../../data/contentData.js'
import SectionHeading from '../ui/SectionHeading.jsx'
import ServiceCard from '../ui/ServiceCard.jsx'
import TextLink from '../ui/TextLink.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function ServicesSection({ services }) {
  return (
    <section id="services" className="section bg-muted">
      <div className="container-page">
        <SectionHeading eyebrow={servicesIntro.eyebrow} title={servicesIntro.title} aside={servicesIntro.aside}>
          <TextLink href="#contact">{servicesIntro.cta}</TextLink>
        </SectionHeading>
        <RevealGroup className="mt-[38px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => <ServiceCard key={s.id} {...s} />)}
        </RevealGroup>
      </div>
    </section>
  )
}
