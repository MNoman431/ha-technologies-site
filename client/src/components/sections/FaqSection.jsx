import { faq } from '../../data/contentData.js'
import Accordion from '../ui/Accordion.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function FaqSection() {
  return (
    <section className="section bg-muted">
      <Reveal className="container-page grid items-start gap-10 lg:grid-cols-[1fr_720px] lg:gap-16">
        <div>
          <p className="eyebrow text-primary">{faq.eyebrow}</p>
          <h2 className="whitespace-pre-line text-[28px] font-normal leading-[1.5] text-ink sm:text-[35px] sm:leading-[52.5px]">{faq.title}</h2>
        </div>
        <Accordion items={faq.items} />
      </Reveal>
    </section>
  )
}
