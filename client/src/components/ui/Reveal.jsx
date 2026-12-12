import { motion } from 'framer-motion'
import { fadeUp, stagger, VIEWPORT } from '../../lib/motion.js'

// `<MotionConfig reducedMotion="user">` (main.jsx) strips transform animations for users who
// prefer reduced motion, so these degrade to simple opacity fades.

/** Fade-up reveal when scrolled into view (once). */
export default function Reveal({ as = 'div', delay = 0, className = '', children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      transition={delay ? { delay } : undefined}
      {...props}
    >
      {children}
    </Tag>
  )
}

/** Reveals once in view and staggers its <RevealItem> children. */
export function RevealGroup({ as = 'div', gap = 0.1, className = '', children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag className={className} variants={stagger(gap)} initial="hidden" whileInView="show" viewport={VIEWPORT} {...props}>
      {children}
    </Tag>
  )
}

/** Child of RevealGroup. `lift` adds a subtle hover raise. */
export function RevealItem({ as = 'div', lift = false, className = '', children, ...props }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      variants={fadeUp}
      whileHover={lift ? { y: -4, transition: { duration: 0.2 } } : undefined}
      {...props}
    >
      {children}
    </Tag>
  )
}
