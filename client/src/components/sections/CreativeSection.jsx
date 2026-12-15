import { creative } from '../../data/contentData.js'
import Button from '../ui/Button.jsx'
import CreativeVisual from '../ui/CreativeVisual.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function CreativeSection() {
  return (
    <section className="section bg-ink text-on-ink">
      <Reveal className="container-page grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-teal">{creative.eyebrow}</p>
          <h2 className="whitespace-pre-line text-[32px] font-normal leading-[1.2] sm:text-[46px] sm:leading-[57.5px]">{creative.title}</h2>
          <p className="mt-6 max-w-xl border-b border-white/15 pb-6 text-lg leading-8 text-ink-muted">{creative.body}</p>
          <dl className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {creative.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-5xl font-medium text-teal/80">{s.value}</dd>
                <dd className="mt-3 text-sm text-ink-muted">{s.label}</dd>
                <dd className="text-sm text-ink-muted">{s.detail}</dd>
              </div>
            ))}
          </dl>
          <Button as="a" href="#quotation" className="mt-10">{creative.cta}</Button>
        </div>
        <CreativeVisual className="mx-auto hidden w-full max-w-[520px] lg:block" />
      </Reveal>
    </section>
  )
}
