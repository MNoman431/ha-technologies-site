import { finalCta } from '../../data/contentData.js'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function FinalCtaSection() {
  return (
    <section className="bg-ink-deep pt-[85px] text-on-ink">
      <Reveal className="container-page flex flex-col items-start justify-between gap-8 pb-[38px] md:flex-row md:items-center">
        <div>
          <p className="eyebrow text-teal">{finalCta.eyebrow}</p>
          <h2 className="max-w-[420px] text-[32px] font-normal leading-[1.2] sm:text-[46px] sm:leading-[56px]">{finalCta.title}</h2>
        </div>
        <Button as="a" href={finalCta.button.href} className="!min-h-[52px]">{finalCta.button.label}</Button>
      </Reveal>
      <div className="container-page border-t border-white/15" />
    </section>
  )
}
