import { clients } from '../../data/contentData.js'
import Reveal from '../ui/Reveal.jsx'

/** Larger client-name wall for the Our Clients page (logo images arrive with real assets). */
export default function ClientNamesSection() {
  return (
    <section className="border-b border-border py-16 md:py-[84px]" aria-labelledby="client-wall-title">
      <div className="container-page">
        <h2 id="client-wall-title" className="text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">{clients.title}</h2>
        <Reveal as="ul" className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {clients.names.map((n) => (
            <li key={n} className="flex min-h-[110px] items-center justify-center bg-white px-4 text-center font-display text-lg font-semibold text-foreground/60">{n}</li>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
