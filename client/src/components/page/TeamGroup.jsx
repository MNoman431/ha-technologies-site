import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/** A titled grid of people. Photos aren't available yet, so each person gets an initials tile. */
export default function TeamGroup({ title, aside, people, large = false, tone = 'white' }) {
  return (
    <section className={`section ${tone === 'muted' ? 'bg-muted' : ''}`}>
      <div className="container-page">
        <SectionHeading title={title} aside={aside} />
        <RevealGroup as="ul" className={`mt-[58px] grid gap-x-6 gap-y-10 ${large ? 'sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
          {people.map(([name, role]) => (
            <RevealItem as="li" key={name} lift>
              <div aria-hidden="true" className={`flex items-center justify-center rounded-sm bg-accent font-display font-semibold text-primary ${large ? 'aspect-[4/5] text-5xl' : 'aspect-square text-3xl'}`}>{initials(name)}</div>
              <h3 className="mt-4 text-lg font-medium leading-7 text-ink">{name}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{role}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
