import { cta } from '../../data/contentData.js'
import { site } from '../../data/siteData.js'
import EnquiryForm from '../forms/EnquiryForm.jsx'
import Icon from '../ui/Icon.jsx'
import Reveal from '../ui/Reveal.jsx'

/** "Your next move" block: pitch on the left, 4-step enquiry form on the right. */
export default function CtaSection() {
  return (
    <section id="quotation" className="section bg-muted">
      <div className="container-page grid items-start gap-12 lg:grid-cols-[1fr_687px]">
        <Reveal className="">
          <p className="eyebrow text-primary">{cta.eyebrow}</p>
          <h2 className="whitespace-pre-line text-[32px] font-normal leading-[1.2] text-ink sm:text-[40px] sm:leading-[50px]">{cta.title}</h2>
          <p className="mt-4 max-w-lg leading-7 text-muted-foreground">{cta.body}</p>
          <ul className="mt-6 space-y-5 text-[15px]">
            {cta.bullets.map((b) => (
              <li key={b} className="flex items-center gap-3 text-muted-foreground"><Icon name="check" size={18} className="text-primary" />{b}</li>
            ))}
          </ul>
          <p className="mt-6 text-foreground">
            Prefer a conversation? <a href={site.phoneHref} className="hover:text-primary">{site.phone}</a>
          </p>
        </Reveal>
        <Reveal delay={0.1}><EnquiryForm /></Reveal>
      </div>
    </section>
  )
}
