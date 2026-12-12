import PageHero from '../components/page/PageHero.jsx'
import TextBlockSection from '../components/page/TextBlockSection.jsx'
import ExpertiseSection from '../components/page/ExpertiseSection.jsx'
import ContactSection from '../components/sections/ContactSection.jsx'
import AffiliationsSection from '../components/sections/AffiliationsSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { aboutPage } from '../data/pagesData.js'

export default function AboutPage() {
  const { hero, intro, whole } = aboutPage
  return (
    <>
      <PageHero current="About us" {...hero} />
      <TextBlockSection eyebrow={intro.eyebrow} title={intro.title} paragraphs={[intro.body]} note={intro.note} />
      <TextBlockSection eyebrow={whole.eyebrow} title={whole.title} paragraphs={whole.paragraphs} tone="muted" />
      <ExpertiseSection />
      <ContactSection />
      <AffiliationsSection />
      <CtaSection />
    </>
  )
}
