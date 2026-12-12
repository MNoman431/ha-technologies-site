import { local } from '../../data/contentData.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import TextLink from '../ui/TextLink.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function LocalSection() {
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={local.eyebrow} title={local.title} aside={local.aside}>
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Icon name="pin" size={16} />{local.tag}</p>
        </SectionHeading>
        <RevealGroup className="mt-[38px] grid items-stretch gap-[18px] md:grid-cols-3">
          {local.cards.map((c) => (
            <RevealItem key={c.number} className="flex flex-col rounded-md border border-border bg-white p-[30px] shadow-card">
              <div className="flex items-start justify-between">
                <span className="grid h-[42px] w-[42px] place-items-center rounded bg-accent text-primary"><Icon name="check" size={20} /></span>
                <span className="text-xs text-muted-foreground">{c.number}</span>
              </div>
              <h3 className="mt-6 text-[22px] font-semibold leading-[31px] text-ink">{c.title}</h3>
              <p className="mb-6 mt-4 flex-1 text-[15px] leading-[26px] text-muted-foreground">{c.text}</p>
              <TextLink href="#contact" className="text-[13px]">{c.cta}</TextLink>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="mt-9 text-sm text-muted-foreground">
          Also from our Islamabad team:{' '}
          {local.also.map((l, i) => (
            <span key={l.label}>
              <a href={l.href} className="text-primary underline underline-offset-2">{l.label}</a>{i < local.also.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
