import { useEffect } from 'react'
import PageHero from '../components/page/PageHero.jsx'
import ServiceSections from '../components/service/ServiceSections.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import { findProduct } from '../data/productsData.js'

/** One template for each product (Real Estate ERP, CRM). Content: data/productsData.js. */
export default function ProductPage({ slug }) {
  const product = findProduct(slug)

  useEffect(() => {
    if (!product) return undefined
    document.title = product.metaTitle
    return () => { document.title = 'HA Technologies | Software House & IT Company in Islamabad' }
  }, [product])

  if (!product) return <NotFoundPage />
  return (
    <>
      <PageHero
        current={product.label}
        trail={[{ label: 'Products', href: '/products/' }]}
        eyebrow={product.eyebrow}
        title={product.title}
        body={product.intro}
        cta={{ label: product.cta, href: '#quotation' }}
      />
      <ServiceSections sections={product.sections} showClients={false} />
      <CtaSection />
    </>
  )
}
