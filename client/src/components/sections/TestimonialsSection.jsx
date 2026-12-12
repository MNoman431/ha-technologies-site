import SectionHeading from '../ui/SectionHeading.jsx'

/**
 * Not rendered on the live site (it has no testimonials). Kept ready for later:
 * pass `testimonials=[{ id, quote, author, role }]` and add it to HomePage.
 */
export default function TestimonialsSection({ testimonials = [] }) {
  if (testimonials.length === 0) return null
  return (
    <section id="testimonials" className="section">
      <div className="container-page">
        <SectionHeading eyebrow="Client voices" title="What our clients say." />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.id} className="flex flex-col rounded-md border border-border p-8 shadow-card">
              <blockquote className="flex-1 leading-7 text-foreground">“{t.quote}”</blockquote>
              <figcaption className="mt-6">
                <p className="font-semibold text-ink">{t.author}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
