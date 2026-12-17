import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from './Icon.jsx'
import SmartLink from './SmartLink.jsx'
import { projectImages } from '../../data/projectImages.js'

const MotionLink = motion.create(SmartLink)

/** Case-study card: image (or neutral placeholder), category, title, summary. Internal hrefs use the router. */
export default function ProjectCard({ id, category, title, summary, image, href = '#contact' }) {
  const src = image ?? projectImages[id]
  return (
    <MotionLink href={href} variants={fadeUp} whileHover={{ y: -6, transition: { duration: 0.2 } }} className="group block">
      <div className="aspect-[16/10] overflow-hidden rounded-lg bg-muted">
        {src ? (
          <img src={src} alt="" loading="lazy" className="h-full w-full object-cover grayscale transition-transform duration-300 group-hover:scale-105 group-hover:grayscale-0 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        ) : null}
      </div>
      <p className="mt-[26px] text-xs font-semibold uppercase leading-[18px] tracking-wider text-primary">{category}</p>
      <h3 className="mt-3 text-[21px] font-normal leading-8 text-ink">
        {title} <Icon name="arrow-up-right" size={16} className="inline" />
      </h3>
      <p className="mt-1.5 text-[15px] leading-[26.5px] text-muted-foreground">{summary}</p>
    </MotionLink>
  )
}
