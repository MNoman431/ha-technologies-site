import { work } from '../../data/contentData.js'
import ProjectCard from '../ui/ProjectCard.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import TextLink from '../ui/TextLink.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

export default function ProjectsSection({ projects }) {
  return (
    <section id="work" className="section">
      <div className="container-page">
        <SectionHeading eyebrow={work.eyebrow} title={work.title}>
          <div className="md:text-right"><TextLink href="/case-studies/" className="text-[15px]">{work.cta}</TextLink></div>
        </SectionHeading>
        <RevealGroup className="mt-[58px] grid gap-8 md:grid-cols-3">
          {projects.map((p) => <ProjectCard key={p.id} {...p} />)}
        </RevealGroup>
      </div>
    </section>
  )
}
