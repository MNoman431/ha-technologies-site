import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import { formatDate } from '../../lib/format.js'
import { postPath } from '../../data/blogData.js'
import Icon from '../ui/Icon.jsx'
import SmartLink from '../ui/SmartLink.jsx'

const MotionLink = motion.create(SmartLink)

/** Blog list card: category + date, title, excerpt. */
export default function PostCard({ slug, title, excerpt, category, date }) {
  return (
    <MotionLink href={postPath(slug)} variants={fadeUp} whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group flex h-full flex-col border-t-2 border-primary pt-6">
      <p className="flex items-center gap-3 text-xs uppercase leading-[18px] text-primary">
        <span className="font-bold">{category}</span>
        <time dateTime={date} className="text-muted-foreground">{formatDate(date)}</time>
      </p>
      <h3 className="mt-4 text-[21px] font-normal leading-8 text-ink">{title}</h3>
      <p className="mt-3 flex-1 text-[15px] leading-[26.5px] text-muted-foreground">{excerpt}</p>
      <span className="mt-6 inline-flex items-center gap-2.5 text-sm font-semibold text-primary group-hover:underline">
        Read more <Icon name="arrow-up-right" size={14} />
      </span>
    </MotionLink>
  )
}
