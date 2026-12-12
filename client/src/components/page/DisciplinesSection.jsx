import { careersPage } from '../../data/pagesData.js'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

/** Career disciplines list with the "not confirmed vacancies" disclaimer. */
export default function DisciplinesSection() {
  const { disciplines } = careersPage
  return (
    <section className="section bg-muted">
      <div className="container-page">
        <SectionHeading eyebrow={disciplines.eyebrow} title={disciplines.title} aside={disciplines.aside} />
        <RevealGroup as="ul" className="mt-[58px] grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {disciplines.items.map((d) => (
            <RevealItem as="li" key={d} className="flex items-center gap-3 border-t border-border py-5 text-lg text-ink">
              <Icon name="check" size={18} className="text-primary" />{d}
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
