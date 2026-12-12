import ClientsBand from '../sections/ClientsBand.jsx'
import CaseStudyGrid from '../page/CaseStudyGrid.jsx'
import StepsSection from '../page/StepsSection.jsx'
import ServiceSummary from './ServiceSummary.jsx'
import ServiceCards from './ServiceCards.jsx'
import ServiceFaq from './ServiceFaq.jsx'

/** Renders one content block of a service page by its `kind`. `tone` alternates the background. */
function Section({ section, tone }) {
  switch (section.kind) {
    case 'summary':
    case 'text':
      return <ServiceSummary {...section} tone={tone} />
    case 'cards':
      return <ServiceCards {...section} tone={tone} />
    case 'steps':
      return <StepsSection eyebrow={section.eyebrow} title={section.title} aside={section.intro} steps={section.items.map((i) => ({ title: i.title, text: i.text ?? i.bullets?.join(' ') }))} tone={tone} />
    case 'faq':
      return <ServiceFaq {...section} />
    case 'work':
      return <CaseStudyGrid eyebrow={section.eyebrow} title={section.title} cta={{ label: 'See our work', href: '/case-studies/' }} />
    default:
      return null
  }
}

/** The page body: the summary, then the client band, then every other block with alternating tones. */
export default function ServiceSections({ sections, showClients = true }) {
  let n = 0
  return sections.map((section, i) => {
    const fixed = section.kind === 'faq' || section.kind === 'work'
    const tone = fixed ? 'white' : n++ % 2 ? 'muted' : 'white'
    return (
      <div key={`${section.kind}-${i}`}>
        <Section section={section} tone={tone} />
        {showClients && i === 0 && <ClientsBand />}
      </div>
    )
  })
}
