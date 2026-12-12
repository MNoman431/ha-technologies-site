import { expertise } from '../../data/pagesData.js'
import FeatureCard from '../ui/FeatureCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup } from '../ui/Reveal.jsx'

/** "One brief. The right expertise." — four discipline columns shared by About and Team. */
export default function ExpertiseSection() {
  return (
    <section className="section bg-muted" aria-labelledby="expertise-title">
      <div className="container-page">
        <SectionHeading eyebrow="What we bring" title={expertise.title} aside={expertise.aside} />
        <RevealGroup className="mt-[58px] grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {expertise.items.map((it, i) => (
            <FeatureCard key={it.title} number={String(i + 1).padStart(2, '0')} icon={it.icon} title={it.title} text={it.text} />
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
