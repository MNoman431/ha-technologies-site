import { affiliations } from '../../data/contentData.js'

export default function AffiliationsSection() {
  return (
    <section className="py-16 md:py-[84px]" aria-labelledby="affiliations-title">
      <div className="container-page">
        <h2 id="affiliations-title" className="text-center text-xs font-normal uppercase text-muted-foreground">Our partnerships &amp; professional affiliations</h2>
        <ul className="mt-12 flex min-h-[68px] flex-wrap items-center justify-center gap-x-10 gap-y-3 font-display text-sm font-semibold text-foreground/50">
          {affiliations.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </div>
    </section>
  )
}
