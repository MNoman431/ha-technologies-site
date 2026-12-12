import { about } from '../../data/contentData.js'
import Button from '../ui/Button.jsx'
import CubesGraphic from '../ui/CubesGraphic.jsx'
import Icon from '../ui/Icon.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import TextLink from '../ui/TextLink.jsx'
import Reveal, { RevealGroup, RevealItem } from '../ui/Reveal.jsx'

const CONNECTED_ICONS = ['users', 'shield', 'check']

export default function AboutSection() {
  return (
    <>
      <section id="about" className="section bg-muted">
        <Reveal className="container-page grid items-center gap-12 lg:min-h-[608px] lg:grid-cols-[1fr_1.1fr]">
          <CubesGraphic className="mx-auto h-auto w-full max-w-[460px]" />
          <div>
            <p className="eyebrow text-primary">{about.eyebrow}</p>
            <h2 className="whitespace-pre-line text-[28px] font-normal leading-[1.3] text-ink sm:text-[36px] sm:leading-[46.8px]">{about.title}</h2>
            <p className="mt-6 max-w-xl leading-7 text-muted-foreground">{about.body}</p>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">{about.note}</p>
            <ul className="mt-6 grid max-w-xl gap-x-8 gap-y-3 sm:grid-cols-2">
              {about.values.map((v) => (
                <li key={v} className="flex items-center gap-3 text-sm text-ink"><Icon name="check" size={14} className="text-primary" />{v}</li>
              ))}
            </ul>
            <TextLink href="#contact" className="mt-8">{about.cta}</TextLink>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHeading eyebrow={about.connectedEyebrow} title={about.connectedTitle} aside={about.connectedAside} />
          <RevealGroup className="mt-[38px] grid gap-10 md:grid-cols-3">
            {about.connected.map((c, i) => (
              <RevealItem key={c.title} className="border-t-2 border-primary pt-[34px]">
                <Icon name={CONNECTED_ICONS[i]} size={26} className="text-primary" />
                <h3 className="mt-10 text-2xl font-normal leading-9 text-ink">{c.title}</h3>
                <p className="mt-4 leading-7 text-muted-foreground">{c.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
    </>
  )
}
