import { partnerLogos } from '../../data/contentData.js'
import Marquee from '../ui/Marquee.jsx'
import PartnerLogo from '../ui/PartnerLogo.jsx'

/** Partner / affiliation marks in a slow right-to-left marquee (pauses on hover, static under reduced motion). */
export default function AffiliationsSection() {
  return (
    <section className="py-16 md:py-[84px]" aria-labelledby="affiliations-title">
      <div className="container-page">
        <h2 id="affiliations-title" className="mb-10 text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Our partnerships &amp; professional affiliations
        </h2>
        <Marquee
          items={partnerLogos}
          label="Our partnerships and professional affiliations"
          secondsPerItem={6}
          className="[--marquee-gap:2.5rem] md:[--marquee-gap:4rem]"
          renderItem={(p) => (
            <span className="block grayscale opacity-75 transition-all duration-300 hover:grayscale-0 hover:opacity-100">
              <PartnerLogo {...p} />
            </span>
          )}
        />
      </div>
    </section>
  )
}
