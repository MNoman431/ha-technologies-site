import { useEffect } from 'react'
import PageHero from '../components/page/PageHero.jsx'
import ServiceSections from '../components/service/ServiceSections.jsx'
import RelatedServices from '../components/service/RelatedServices.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { findService, relatedServices } from '../data/serviceCatalog.js'
import { useServicePage } from '../hooks/useServicePage.js'

/** One template for every service: content comes from data/services/<slug>.json via the api layer. */
export default function ServicePage({ slug }) {
  const service = findService(slug)
  const { page, status } = useServicePage(slug)

  useEffect(() => {
    if (page?.metaTitle) document.title = page.metaTitle
    return () => { document.title = 'HA Technologies | Software House & IT Company in Islamabad' }
  }, [page])

  if (!service || status === 'error') return <NotFoundPage />
  if (status === 'loading') return <div className="min-h-[60vh]" aria-busy="true" aria-label="Loading" />

  return (
    <>
      <PageHero
        current={service.label}
        trail={[{ label: 'Services', href: '/services/' }]}
        eyebrow={page.eyebrow}
        title={page.title}
        body={page.intro}
        cta={{ label: 'Get a free consultation', href: '#quotation' }}
      />
      <ServiceSections sections={page.sections} />
      <RelatedServices services={relatedServices(service, page.related)} />
      <CtaSection />
    </>
  )
}
