import { clients } from '../../data/contentData.js'
import Reveal from '../ui/Reveal.jsx'

export default function ClientsBand() {
  return (
    <section aria-labelledby="clients-title" className="border-b border-border py-[35px]">
      <Reveal className="container-page">
        <h2 id="clients-title" className="text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">{clients.title}</h2>
        <ul className="mt-6 flex min-h-[96px] flex-wrap items-center justify-center gap-x-10 gap-y-3 font-display text-lg font-semibold text-foreground/40">
          {clients.names.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </Reveal>
    </section>
  )
}
