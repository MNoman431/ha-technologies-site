import { motion } from 'framer-motion'
import { hero, stats } from '../../data/contentData.js'
import { fadeUp, stagger } from '../../lib/motion.js'
import Button from '../ui/Button.jsx'
import HeroVisual from '../ui/HeroVisual.jsx'
import TechBackdrop from '../ui/TechBackdrop.jsx'
import Icon from '../ui/Icon.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function HeroSection() {
  return (
    <>
      <section id="home" className="relative overflow-hidden bg-ink-deep text-on-ink">
        <TechBackdrop />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,oklch(30%_0.05_188/0.55),transparent_60%)]" />
        <div className="container-page relative grid min-h-[669px] items-center gap-8 py-16 lg:grid-cols-[1fr_1fr] lg:py-0">
          {/* Copy: staggered fade-up on load (badge → headline → subtext → CTAs → badges) */}
          <motion.div className="max-w-[560px]" variants={stagger(0.12, 0.1)} initial="hidden" animate="show">
            <motion.p variants={fadeUp} className="eyebrow !mb-8 text-ink-muted">{hero.eyebrow}</motion.p>
            <motion.h1 variants={fadeUp} className="max-w-[500px] text-[40px] font-semibold leading-[1.15] sm:text-5xl lg:text-[60px] lg:leading-[69px]">
              {hero.titleLead}{' '}
              <span className="text-teal [text-shadow:0_0_40px_oklch(76%_0.09_185/0.35)]">{hero.titleAccent}</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-8 text-lg leading-[1.8] text-ink-muted">{hero.body}</motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Button as="a" href={hero.primaryCta.href}>{hero.primaryCta.label}</Button>
              <Button as="a" href={hero.secondaryCta.href} variant="outline">{hero.secondaryCta.label}</Button>
            </motion.div>
            <motion.ul variants={fadeUp} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-muted">
              {hero.badges.map((b, i) => (
                <li key={b} className="flex items-center gap-2">
                  <Icon name={i === 0 ? 'shield' : 'check'} size={14} className="text-teal" />{b}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          <div className="relative">
            <HeroVisual className="mx-auto w-full max-w-[320px] sm:max-w-[420px] lg:max-w-[560px]" />
            <p className="absolute right-0 top-[18%] hidden border-l border-white/40 pl-3 text-[10px] uppercase leading-4 text-ink-muted lg:block">{hero.captions[0]}</p>
            <p className="absolute bottom-[18%] right-0 hidden border-l border-white/40 pl-3 text-[10px] uppercase leading-4 text-ink-muted lg:block">{hero.captions[1]}</p>
          </div>
        </div>
      </section>

      <section aria-label="Company statistics" className="border-b border-border bg-white">
        <RevealGroup as="dl" gap={0.08} className="container-page grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <RevealItem key={s.label} className={`flex items-center gap-4 px-2 py-8 lg:px-8 ${i > 0 ? 'lg:border-l lg:border-border' : 'lg:pl-0'}`}>
              <dd className="order-1 font-display text-3xl font-bold text-ink md:text-[35px]">{s.value}</dd>
              <dt className="order-2 max-w-[90px] text-sm leading-6 text-muted-foreground">{s.label}</dt>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>
    </>
  )
}
