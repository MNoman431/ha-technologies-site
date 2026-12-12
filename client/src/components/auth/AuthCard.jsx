import { motion } from 'framer-motion'
import { fadeUp } from '../../lib/motion.js'

/** Centered card shell shared by every auth page. */
export default function AuthCard({ eyebrow, title, intro, children, footer }) {
  return (
    <section className="bg-muted py-16 md:py-24">
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="container-page">
        <div className="mx-auto w-full max-w-[480px] rounded-md border border-border bg-white p-6 shadow-pop sm:p-10">
          {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
          <h1 className="text-[28px] font-semibold leading-[1.25] text-ink sm:text-[32px]">{title}</h1>
          {intro && <p className="mt-3 leading-7 text-muted-foreground">{intro}</p>}
          <div className="mt-8">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center text-[15px] text-muted-foreground">{footer}</p>}
      </motion.div>
    </section>
  )
}

/** Form-level error banner (wrong password, network down, …). */
export function FormError({ message }) {
  if (!message) return null
  return <p role="alert" className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>
}
