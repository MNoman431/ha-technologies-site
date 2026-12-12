import PageHero from '../components/page/PageHero.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import { RevealGroup } from '../components/ui/Reveal.jsx'
import { ServiceLinkCard } from '../components/service/RelatedServices.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { products, productsHub } from '../data/productsData.js'

/** /products/ — the two products the "Product" menu leads to. */
export default function ProductsPage() {
  return (
    <>
      <PageHero current="Products" eyebrow={productsHub.eyebrow} title={productsHub.title} body={productsHub.intro} cta={{ label: 'Talk to our team', href: '#quotation' }} />
      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow={productsHub.listEyebrow} title={productsHub.listTitle} />
          <RevealGroup className="mt-[58px] grid gap-5 md:grid-cols-2">
            {products.map((p) => <ServiceLinkCard key={p.slug} label={p.label} description={p.hubSummary} href={p.path} />)}
          </RevealGroup>
        </div>
      </section>
      <CtaSection />
    </>
  )
}
