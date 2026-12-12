import PageHero from '../components/page/PageHero.jsx'
import ClientNamesSection from '../components/page/ClientNamesSection.jsx'
import ReachSection from '../components/page/ReachSection.jsx'
import CaseStudyGrid from '../components/page/CaseStudyGrid.jsx'
import AffiliationsSection from '../components/sections/AffiliationsSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { clientsPage } from '../data/pagesData.js'

export default function ClientsPage() {
  return (
    <>
      <PageHero current="Our Clients" {...clientsPage.hero} />
      <ClientNamesSection />
      <ReachSection />
      <CaseStudyGrid {...clientsPage.work} />
      <AffiliationsSection />
      <CtaSection />
    </>
  )
}
