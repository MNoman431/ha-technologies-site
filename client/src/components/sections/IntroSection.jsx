import { intro } from '../../data/contentData.js'
import FeatureCard from '../ui/FeatureCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function IntroSection() {
  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading eyebrow={intro.eyebrow} title={intro.title} aside={intro.aside} />
        <RevealGroup className="mt-[38px] grid gap-10 md:grid-cols-3">
          {intro.cards.map((c) => <FeatureCard key={c.number} {...c} href="#contact" />)}
        </RevealGroup>
      </div>
    </section>
  )
}
