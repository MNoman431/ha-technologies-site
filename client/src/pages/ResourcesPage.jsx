import PageHero from '../components/page/PageHero.jsx'
import { ServiceLinkCard } from '../components/service/RelatedServices.jsx'
import { RevealGroup } from '../components/ui/Reveal.jsx'
import CtaSection from '../components/sections/CtaSection.jsx'
import { resourcesPage } from '../data/blogData.js'

/** /resources/ — entry point to the blog, case studies and client support. */
export default function ResourcesPage() {
  const { eyebrow, title, intro, cards } = resourcesPage
  return (
    <>
      <PageHero current="Resources" eyebrow={eyebrow} title={title} body={intro} compact />
      <section className="section" aria-label="Resources">
        <div className="container-page">
          <RevealGroup className="grid gap-5 md:grid-cols-3">
            {cards.map((c) => <ServiceLinkCard key={c.href} {...c} />)}
          </RevealGroup>
        </div>
      </section>
      <CtaSection />
    </>
  )
}
