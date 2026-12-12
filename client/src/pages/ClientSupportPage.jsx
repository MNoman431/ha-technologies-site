import PageHero from '../components/page/PageHero.jsx'
import ContactSection from '../components/sections/ContactSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { supportPage } from '../data/blogData.js'

/** /client-support/ — offices and a way to reach the team about an existing project. */
export default function ClientSupportPage() {
  return (
    <>
      <PageHero current="Client support" trail={[{ label: 'Resources', href: '/resources/' }]} eyebrow={supportPage.eyebrow} title={supportPage.title} body={supportPage.intro} compact />
      <ContactSection />
      <CtaSection />
    </>
  )
}
