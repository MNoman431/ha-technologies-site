import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from './Icon.jsx'
import SmartLink from './SmartLink.jsx'

const MotionLink = motion.create(SmartLink)

/** Case-study card: image (or neutral placeholder), category, title, summary. Internal hrefs use the router. */
export default function ProjectCard({ category, title, summary, image, href = '#contact' }) {
  return (
    <MotionLink href={href} variants={fadeUp} whileHover={{ y: -6, transition: { duration: 0.2 } }} className="group block">
      <div className="h-[283px] overflow-hidden rounded-sm bg-muted">
        {image ? (
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover grayscale transition group-hover:scale-105" />
        ) : null}
      </div>
      <p className="mt-[26px] text-xs uppercase leading-[18px] text-primary">{category}</p>
      <h3 className="mt-3 text-[21px] font-normal leading-8 text-ink">
        {title} <Icon name="arrow-up-right" size={16} className="inline" />
      </h3>
      <p className="mt-1.5 text-[15px] leading-[26.5px] text-muted-foreground">{summary}</p>
    </MotionLink>
  )
}
