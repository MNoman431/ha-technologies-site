import PageHero from '../components/page/PageHero.jsx'
import TextBlockSection from '../components/page/TextBlockSection.jsx'
import CaseStudyGrid from '../components/page/CaseStudyGrid.jsx'
import StepsSection from '../components/page/StepsSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { caseStudiesPage } from '../data/pagesData.js'

export default function CaseStudiesPage() {
  const { hero, intro, grid, method } = caseStudiesPage
  return (
    <>
      <PageHero current="Case studies" {...hero} />
      <TextBlockSection eyebrow={intro.eyebrow} title={intro.title} paragraphs={[intro.body]} />
      <CaseStudyGrid {...grid} />
      <StepsSection {...method} tone="muted" />
      <CtaSection />
    </>
  )
}
