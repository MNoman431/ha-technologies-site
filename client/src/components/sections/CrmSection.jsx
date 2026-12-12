import { crm } from '../../data/contentData.js'
import SmartLink from '../ui/SmartLink.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function CrmSection() {
  return (
    <section id="crm" className="section bg-accent">
      <Reveal className="container-page grid items-center gap-12 lg:grid-cols-[1fr_595px]">
        <div>
          <p className="eyebrow text-primary">{crm.eyebrow}</p>
          <h2 className="whitespace-pre-line text-[32px] font-normal leading-[1.2] text-ink sm:text-[43px] sm:leading-[56px]">{crm.title}</h2>
          <p className="mt-[18px] max-w-xl leading-7 text-muted-foreground">{crm.body}</p>
          <Button as={SmartLink} href="/products/crm/" className="mt-7 !min-h-9 !px-4 !font-medium">{crm.cta}</Button>
        </div>
        <div className="border-t-2 border-primary pb-8 pt-8">
          <p className="flex items-center justify-end gap-3 font-display text-xl font-bold text-primary">
            <Icon name="users" size={22} />{crm.journeyTitle}
          </p>
          <ol className="mt-5">
            {crm.steps.map((s, i) => (
              <li key={s} className="flex items-center justify-between border-b border-primary/15 py-[23px]">
                <span className="flex items-baseline gap-4">
                  <span className="text-[13px] text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-display text-[17px] font-bold leading-[26px] text-ink">{s}</span>
                </span>
                <Icon name="arrow-up-right" size={16} className="text-primary" />
              </li>
            ))}
          </ol>
          <p className="mt-[23px] text-[13px] leading-[23px] text-muted-foreground">{crm.note}</p>
        </div>
      </Reveal>
    </section>
  )
}
