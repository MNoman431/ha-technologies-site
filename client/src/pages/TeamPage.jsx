import PageHero from '../components/page/PageHero.jsx'
import TeamGroup from '../components/page/TeamGroup.jsx'
import ExpertiseSection from '../components/page/ExpertiseSection.jsx'
import TextBlockSection from '../components/page/TextBlockSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { teamPage } from '../data/pagesData.js'

export default function TeamPage() {
  const { hero, groups, learning } = teamPage
  return (
    <>
      <PageHero current="Team" {...hero} />
      {groups.map((g, i) => <TeamGroup key={g.id} {...g} tone={i === 1 ? 'muted' : 'white'} />)}
      <ExpertiseSection />
      <TextBlockSection eyebrow={learning.eyebrow} title={learning.title} paragraphs={[learning.body]} />
      <CtaSection />
    </>
  )
}
