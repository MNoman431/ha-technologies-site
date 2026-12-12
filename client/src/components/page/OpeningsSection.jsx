import { careersPage } from '../../data/pagesData.js'
import Button from '../ui/Button.jsx'
import SmartLink from '../ui/SmartLink.jsx'
import Reveal from '../ui/Reveal.jsx'
import StepsSection from './StepsSection.jsx'

/** Job openings (currently none) followed by the four-step hiring process. */
export default function OpeningsSection() {
  const { openings } = careersPage
  return (
    <>
      <section id="job-openings" className="section">
        <div className="container-page">
          <Reveal className="grid items-center gap-8 border border-border p-8 md:grid-cols-[1fr_auto] md:p-12">
            <div>
              <h2 className="text-[28px] font-semibold leading-[1.25] text-ink md:text-4xl">{openings.title}</h2>
              <p className="mt-4 max-w-[640px] leading-7 text-muted-foreground">{openings.empty}</p>
            </div>
            <Button as={SmartLink} href={openings.cta.href}>{openings.cta.label}</Button>
          </Reveal>
        </div>
      </section>
      <StepsSection eyebrow="Hiring process" title="From CV link to conversation." steps={openings.steps} tone="muted" />
    </>
  )
}
