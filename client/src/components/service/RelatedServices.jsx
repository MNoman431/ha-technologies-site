import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import SmartLink from '../ui/SmartLink.jsx'
import { RevealGroup } from '../ui/Reveal.jsx'

const MotionLink = motion.create(SmartLink)

/** Link card used by the related-services strip and the services hub. */
export function ServiceLinkCard({ label, description, href }) {
  return (
    <MotionLink href={href} variants={fadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group flex h-full flex-col rounded-md border border-border bg-white p-6 transition-colors hover:border-primary/50 hover:shadow-card">
      <h3 className="flex items-center justify-between gap-3 text-lg font-semibold leading-7 text-ink">
        {label}<Icon name="arrow-up-right" size={16} className="shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
      </h3>
      <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{description}</p>
    </MotionLink>
  )
}

export default function RelatedServices({ services }) {
  if (!services.length) return null
  return (
    <section className="section" aria-labelledby="related-title">
      <div className="container-page">
        <SectionHeading eyebrow="More ways forward" title="Connected expertise." />
        <RevealGroup className="mt-[58px] grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => <ServiceLinkCard key={s.slug} {...s} />)}
        </RevealGroup>
      </div>
    </section>
  )
}
