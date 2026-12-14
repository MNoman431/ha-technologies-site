import { clients } from '../../data/contentData.js'
import Marquee from '../ui/Marquee.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function ClientsBand() {
  return (
    <section aria-labelledby="clients-title" className="border-b border-border py-[35px]">
      <Reveal className="container-page">
        <h2 id="clients-title" className="text-center text-sm font-semibold uppercase tracking-wide text-muted-foreground">{clients.title}</h2>
      </Reveal>
      {/* Full-bleed so names slide in from the screen edges, not from inside the page margins. */}
      <Marquee items={clients.names} label="Clients and partners" className="mt-6 min-h-[96px]" />
    </section>
  )
}
