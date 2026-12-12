import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'
import Icon from './Icon.jsx'
import TextLink from './TextLink.jsx'

/** Top-ruled, borderless card (numbered). Used for intro / marketing / local-SEO blocks. */
export default function FeatureCard({ number, icon, title, text, cta, href }) {
  return (
    <motion.article variants={fadeUp} whileHover={{ y: -6, transition: { duration: 0.2 } }} className="flex flex-col border-t-2 border-primary pt-6">
      <div className="flex items-center justify-between text-xs text-primary">
        <span>{number}</span>
        {icon && <Icon name={icon} size={26} />}
      </div>
      <h3 className="mt-9 text-2xl font-normal leading-9 text-ink">{title}</h3>
      {text && <p className="mt-4 leading-7 text-muted-foreground">{text}</p>}
      {cta && <TextLink href={href} className="mt-6">{cta}</TextLink>}
    </motion.article>
  )
}
