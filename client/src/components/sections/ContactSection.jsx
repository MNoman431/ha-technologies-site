import { offices } from '../../data/siteData.js'
import { contact } from '../../data/contentData.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import TextLink from '../ui/TextLink.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

const labelOf = (o) => o.label.toUpperCase()

export default function ContactSection() {
  return (
    <section id="contact" className="section">
      <div className="container-page">
        <SectionHeading eyebrow={contact.eyebrow} title={contact.title} aside={contact.aside} />
        <RevealGroup as="ul" className="mt-[38px] grid gap-10 md:grid-cols-3">
          {offices.map((o) => (
            <RevealItem as="li" key={o.city} className="border-t border-border pt-[30px]">
              <Icon name="pin" size={22} className="text-primary" />
              <p className="eyebrow mt-[18px] text-primary">{labelOf(o)}</p>
              <h3 className="text-[30px] font-normal leading-[45px] text-ink">{o.city}</h3>
              <address className="mt-[14px] not-italic leading-[27.5px] text-muted-foreground">{o.address}</address>
              <p className="mt-[14px]"><a href={o.phoneHref} className="text-foreground hover:text-primary">{o.phone}</a></p>
              <TextLink href={o.mapUrl} className="mt-[14px]">Get direction</TextLink>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
