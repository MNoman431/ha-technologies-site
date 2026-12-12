import HeroSection from '../components/sections/HeroSection.jsx'
import ClientsBand from '../components/sections/ClientsBand.jsx'
import IntroSection from '../components/sections/IntroSection.jsx'
import MarketingSection from '../components/sections/MarketingSection.jsx'
import CreativeSection from '../components/sections/CreativeSection.jsx'
import ServicesSection from '../components/sections/ServicesSection.jsx'
import LocalSection from '../components/sections/LocalSection.jsx'
import FaqSection from '../components/sections/FaqSection.jsx'
import AiSection from '../components/sections/AiSection.jsx'
import ProcessSection from '../components/sections/ProcessSection.jsx'
import ProjectsSection from '../components/sections/ProjectsSection.jsx'
import CrmSection from '../components/sections/CrmSection.jsx'
import TechStackSection from '../components/sections/TechStackSection.jsx'
import AboutSection from '../components/sections/AboutSection.jsx'
import AffiliationsSection from '../components/sections/AffiliationsSection.jsx'
import IndustriesSection from '../components/sections/IndustriesSection.jsx'
import ContactSection from '../components/sections/ContactSection.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import FinalCtaSection from '../components/sections/FinalCtaSection.jsx'
import { useAsyncData } from '../hooks/useAsyncData.js'
import { getServices, getProjects } from '../services/api.js'
import { services as fallbackServices } from '../data/servicesData.js'
import { projects as fallbackProjects } from '../data/projectsData.js'

export default function HomePage() {
  // Local data renders instantly; once the Express API exists the fetched data replaces it.
  const { data: services } = useAsyncData(getServices, fallbackServices)
  const { data: projects } = useAsyncData(getProjects, fallbackProjects)

  return (
    <>
      <HeroSection />
      <ClientsBand />
      <IntroSection />
      <MarketingSection />
      <CreativeSection />
      <ServicesSection services={services} />
      <LocalSection />
      <FaqSection />
      <AiSection />
      <ProcessSection />
      <ProjectsSection projects={projects} />
      <CrmSection />
      <TechStackSection />
      <AboutSection />
      <IndustriesSection />
      <AffiliationsSection />
      <ContactSection />
      <CtaSection />
      <FinalCtaSection />
    </>
  )
}
