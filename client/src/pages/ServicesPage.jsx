import { useEffect, useState } from 'react'
import PageHero from '../components/page/PageHero.jsx'
import { ServiceLinkCard } from '../components/service/RelatedServices.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import { RevealGroup } from '../components/ui/Reveal.jsx'
import ServiceSummary from '../components/service/ServiceSummary.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { serviceGroups } from '../data/serviceCatalog.js'
import { getServicesHub } from '../services/api.js'

/** /services/ — every service, grouped exactly like the mega-menu. */
export default function ServicesPage() {
  const [hub, setHub] = useState(null)
  useEffect(() => { getServicesHub().then(setHub) }, [])
  if (!hub) return <div className="min-h-[60vh]" aria-busy="true" aria-label="Loading" />

  return (
    <>
      <PageHero current="Services" eyebrow={hub.eyebrow} title={hub.title} body={hub.intro} cta={{ label: 'Talk to our team', href: '#quotation' }} />
      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow={hub.listEyebrow} title={hub.listTitle} aside={hub.listIntro} />
          <div className="mt-[58px] space-y-16">
            {serviceGroups.map((g) => (
              <div key={g.title} className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-10">
                <h3 className="font-display text-xl font-semibold text-ink">{g.title}</h3>
                <RevealGroup className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {g.items.map((s) => <ServiceLinkCard key={s.href} {...s} />)}
                </RevealGroup>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ServiceSummary eyebrow={hub.world.eyebrow} title={hub.world.title} paragraphs={[hub.world.text]} tone="muted" />
      <CtaSection />
    </>
  )
}
