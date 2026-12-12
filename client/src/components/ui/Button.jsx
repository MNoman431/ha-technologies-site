import { motion } from 'framer-motion'
import Icon from './Icon.jsx'

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  outline: 'border border-white/50 text-white hover:bg-white/10',
  ghost: 'border border-border text-foreground hover:border-foreground',
}
const MOTION = { a: motion.a, button: motion.button }

/**
 * Polymorphic button: `as` can be 'a', 'button' (default) or a component (e.g. router Link).
 * Props: variant (primary|outline|ghost), arrow (show ↗ icon), className + native props.
 * Lifts slightly on hover and presses on tap (disabled for reduced-motion users via MotionConfig).
 */
export default function Button({ as = 'button', variant = 'primary', arrow = true, className = '', children, ...props }) {
  const Tag = MOTION[as] ?? as
  const animated = Boolean(MOTION[as]) && !props.disabled
  const typeProps = as === 'button' ? { type: props.type ?? 'button' } : {}
  const motionProps = animated ? { whileHover: { y: -2, scale: 1.02 }, whileTap: { scale: 0.98 } } : {}
  return (
    <Tag
      {...typeProps}
      {...motionProps}
      className={`inline-flex min-h-12 items-center justify-center gap-3 rounded-sm px-6 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
      {arrow && <Icon name="arrow-up-right" size={15} />}
    </Tag>
  )
}
