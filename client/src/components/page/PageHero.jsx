import { Fragment } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { fadeUp, stagger } from '../../lib/motion.js'
import Button from '../ui/Button.jsx'
import SmartLink from '../ui/SmartLink.jsx'
import TechBackdrop from '../ui/TechBackdrop.jsx'

/** Dark inner-page hero: breadcrumb, H1, intro and one CTA. `current` is the breadcrumb label. */
export default function PageHero({ current, title, body, cta, eyebrow, trail = [], compact = false }) {
  return (
    <section className="relative overflow-hidden bg-ink-deep text-on-ink" aria-labelledby="page-title">
      <TechBackdrop />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,oklch(30%_0.05_188/0.55),transparent_60%)]" />
      <div className={`container-page relative flex items-center py-16 md:py-24 ${compact ? 'min-h-[360px] md:min-h-[440px]' : 'min-h-[420px] md:min-h-[650px]'}`}>
        <motion.div className="max-w-[760px]" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
          <motion.nav variants={fadeUp} aria-label="Breadcrumb" className="mb-8 text-xs uppercase tracking-wide text-ink-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              {trail.map((t) => (
                <Fragment key={t.href}>
                  <li aria-hidden="true">/</li>
                  <li><Link to={t.href} className="hover:text-white">{t.label}</Link></li>
                </Fragment>
              ))}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-teal">{current}</li>
            </ol>
          </motion.nav>
          {eyebrow && <motion.p variants={fadeUp} className="eyebrow !mb-5 text-teal">{eyebrow}</motion.p>}
          <motion.h1 id="page-title" variants={fadeUp} className={compact ? 'text-[32px] font-semibold leading-[1.2] sm:text-[42px] lg:text-[52px] lg:leading-[62px]' : 'text-[36px] font-semibold leading-[1.15] sm:text-5xl lg:text-[60px] lg:leading-[69px]'}>{title}</motion.h1>
          <motion.p variants={fadeUp} className="mt-8 max-w-[620px] text-lg leading-[1.8] text-ink-muted">{body}</motion.p>
          {cta && (
            <motion.div variants={fadeUp} className="mt-10">
              <Button as={SmartLink} href={cta.href}>{cta.label}</Button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
