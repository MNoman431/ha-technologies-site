import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup } from '../ui/Reveal.jsx'

const COLUMNS = { 2: 'md:grid-cols-2', 4: 'sm:grid-cols-2 lg:grid-cols-4' }

function Card({ index, title, text, bullets }) {
  return (
    <motion.article variants={fadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }} className="flex flex-col border-t-2 border-primary pt-6">
      <span className="text-xs text-primary">{String(index + 1).padStart(2, '0')}</span>
      <h3 className="mt-6 text-[21px] font-normal leading-8 text-ink">{title}</h3>
      {text && <p className="mt-3 leading-7 text-muted-foreground">{text}</p>}
      {bullets && (
        <ul className="mt-4 space-y-3">
          {bullets.map((b) => (
            <li key={b} className="flex gap-3 leading-7 text-muted-foreground"><Icon name="check" size={18} className="mt-1 shrink-0 text-primary" />{b}</li>
          ))}
        </ul>
      )}
    </motion.article>
  )
}

/** Numbered, top-ruled cards (problems, capabilities, commitments, process). */
export default function ServiceCards({ eyebrow, title, intro, items = [], outro, tone = 'white' }) {
  const columns = COLUMNS[items.length] ?? 'sm:grid-cols-2 lg:grid-cols-3'
  return (
    <section className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title} aside={intro} />
        <RevealGroup className={`mt-[58px] grid gap-x-8 gap-y-12 ${columns}`}>
          {items.map((it, i) => <Card key={it.title} index={i} {...it} />)}
        </RevealGroup>
        {outro && <p className="mt-12 max-w-[760px] text-lg font-semibold leading-8 text-ink">{outro}</p>}
      </div>
    </section>
  )
}
