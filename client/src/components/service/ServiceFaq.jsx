import Accordion from '../ui/Accordion.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function ServiceFaq({ eyebrow, title, faq = [], tone = 'muted' }) {
  return (
    <section className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <Reveal className="container-page grid items-start gap-10 lg:grid-cols-[1fr_720px] lg:gap-16">
        <div>
          {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
          <h2 className="text-[28px] font-semibold leading-[1.25] text-ink sm:text-4xl md:text-[40px] md:leading-[50px]">{title}</h2>
        </div>
        <Accordion items={faq.map(({ q, a }) => ({ q, a }))} />
      </Reveal>
    </section>
  )
}
