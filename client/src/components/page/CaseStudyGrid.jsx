import { caseStudies } from '../../data/pagesData.js'
import ProjectCard from '../ui/ProjectCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import TextLink from '../ui/TextLink.jsx'
import { RevealGroup } from '../ui/Reveal.jsx'

/** The seven selected case studies. `cta` adds a "See our work" link in the heading aside. */
export default function CaseStudyGrid({ eyebrow, title, cta }) {
  return (
    <section className="section" aria-labelledby="case-grid-title">
      <div className="container-page">
        <SectionHeading eyebrow={eyebrow} title={title}>
          {cta && <div className="md:text-right"><TextLink href={cta.href} className="text-[15px]">{cta.label}</TextLink></div>}
        </SectionHeading>
        <RevealGroup className="mt-[58px] grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {caseStudies.map((c) => <ProjectCard key={c.id} {...c} />)}
        </RevealGroup>
      </div>
    </section>
  )
}
