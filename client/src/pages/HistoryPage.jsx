import PageHero from '../components/page/PageHero.jsx'
import StepsSection from '../components/page/StepsSection.jsx'
import TextBlockSection from '../components/page/TextBlockSection.jsx'
import AffiliationsSection from '../components/sections/AffiliationsSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import TextLink from '../components/ui/TextLink.jsx'
import { aboutPage, historyPage } from '../data/pagesData.js'

export default function HistoryPage() {
  const { hero, timeline } = historyPage
  const { intro } = aboutPage
  return (
    <>
      <PageHero current="Our History" {...hero} />
      <StepsSection {...timeline} />
      <TextBlockSection eyebrow={intro.eyebrow} title={intro.title} paragraphs={[intro.body]} note={intro.note} tone="muted">
        <TextLink href="/about-us/">Meet HA Technologies</TextLink>
      </TextBlockSection>
      <AffiliationsSection />
      <CtaSection />
    </>
  )
}
