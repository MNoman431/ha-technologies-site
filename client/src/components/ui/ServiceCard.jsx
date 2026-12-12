import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from './Icon.jsx'
import TextLink from './TextLink.jsx'

/** Boxed card used in the "What we do" grid. */
export default function ServiceCard({ number, icon, title, description, href }) {
  return (
    <motion.article variants={fadeUp} whileHover={{ y: -6, transition: { duration: 0.2 } }} className="flex flex-col rounded-md border border-border bg-white p-[30px] shadow-card transition-colors hover:border-primary/50 hover:shadow-pop">
      <div className="flex items-start justify-between">
        <span className="grid h-[42px] w-[42px] place-items-center rounded bg-accent text-primary">
          <Icon name={icon} size={20} />
        </span>
        <span className="text-xs text-muted-foreground">{number}</span>
      </div>
      <h3 className="mt-7 text-[21px] font-bold leading-8 text-ink">{title}</h3>
      <p className="mb-[22px] mt-3 flex-1 text-[15px] leading-[26.5px] text-muted-foreground">{description}</p>
      <TextLink href={href}>Explore service</TextLink>
    </motion.article>
  )
}
