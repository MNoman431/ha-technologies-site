import { careersPage } from '../../data/pagesData.js'
import CareerForm from '../forms/CareerForm.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function ApplicationSection() {
  const { application } = careersPage
  return (
    <section id="career-application" className="section">
      <div className="container-page grid items-start gap-12 lg:grid-cols-[1fr_687px]">
        <Reveal>
          <p className="eyebrow text-primary">{application.eyebrow}</p>
          <h2 className="text-[32px] font-semibold leading-[1.2] text-ink sm:text-[40px] sm:leading-[50px]">{application.title}</h2>
          <p className="mt-4 max-w-lg leading-7 text-muted-foreground">{application.body}</p>
          <p className="mt-4 max-w-lg leading-7 text-muted-foreground">{application.note}</p>
        </Reveal>
        <Reveal delay={0.1}><CareerForm /></Reveal>
      </div>
    </section>
  )
}
