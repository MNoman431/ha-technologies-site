import { careersPage } from '../../data/pagesData.js'
import FeatureCard from '../ui/FeatureCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup } from '../ui/Reveal.jsx'

export default function CultureSection() {
  const { culture } = careersPage
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={culture.eyebrow} title={culture.title} aside={culture.aside} />
        <RevealGroup className="mt-[58px] grid gap-8 md:grid-cols-3">
          {culture.items.map((it, i) => (
            <FeatureCard key={it.title} number={String(i + 1).padStart(2, '0')} icon={it.icon} title={it.title} text={it.text} />
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
