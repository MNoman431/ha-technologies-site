import PageHero from '../components/page/PageHero.jsx'
import CultureSection from '../components/page/CultureSection.jsx'
import DisciplinesSection from '../components/page/DisciplinesSection.jsx'
import OpeningsSection from '../components/page/OpeningsSection.jsx'
import ApplicationSection from '../components/page/ApplicationSection.jsx'
import { careersPage } from '../data/pagesData.js'

export default function CareersPage() {
  return (
    <>
      <PageHero current="Careers" {...careersPage.hero} />
      <CultureSection />
      <DisciplinesSection />
      <OpeningsSection />
      <ApplicationSection />
    </>
  )
}
