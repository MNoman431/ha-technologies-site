import { ai } from '../../data/contentData.js'
import Button from '../ui/Button.jsx'
import Reveal from '../ui/Reveal.jsx'

const CUBE_OPACITY = [0.5, 0.35, 0.6, 0.45, 1, 0.5, 0.4, 0.7, 0.55]

export default function AiSection() {
  return (
    <section id="ai" className="bg-ink text-on-ink">
      <Reveal className="container-page grid min-h-[510px] items-center gap-10 py-16 lg:grid-cols-2 lg:py-0">
        <div>
          <p className="eyebrow text-teal">{ai.eyebrow}</p>
          <h2 className="whitespace-pre-line text-[32px] font-normal leading-[1.2] sm:text-[40px] sm:leading-[52px]">{ai.title}</h2>
          <p className="mt-6 max-w-md leading-7 text-ink-muted">{ai.body}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {ai.tags.map((t) => <li key={t} className="rounded-sm border border-white/40 px-2.5 py-2 text-xs">{t}</li>)}
          </ul>
          <Button as="a" href="#quotation" className="mt-8">{ai.cta}</Button>
        </div>
        <div aria-hidden="true" className="mx-auto grid w-64 grid-cols-3 gap-4 [transform:rotateX(55deg)_rotateZ(-35deg)] sm:w-80 lg:ml-auto">
          {CUBE_OPACITY.map((o, i) => (
            <span key={i} className="aspect-square rounded-sm bg-gradient-to-br from-teal to-primary shadow-[0_0_40px_oklch(76%_0.09_185/0.3)]" style={{ opacity: o }} />
          ))}
        </div>
      </Reveal>
    </section>
  )
}
