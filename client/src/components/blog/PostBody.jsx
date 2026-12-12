import { Link } from 'react-router-dom'
import { relatedServiceLinks } from '../../data/blogData.js'
import Icon from '../ui/Icon.jsx'

const H2 = 'mt-12 text-[26px] font-semibold leading-[1.3] text-ink sm:text-[30px]'

/** Article body from the post's block list (h2 / p / ul), then sources and related services. */
export default function PostBody({ post }) {
  return (
    <article className="container-page py-16 md:py-[84px]">
      <div className="mx-auto max-w-[760px]">
        {post.body.map((b, i) => {
          if (b.k === 'h2') return <h2 key={i} className={i === 0 ? H2.replace('mt-12', 'mt-0') : H2}>{b.t}</h2>
          if (b.k === 'ul') {
            return (
              <ul key={i} className="mt-5 space-y-3">
                {b.items.map((it) => <li key={it} className="flex gap-3 text-[17px] leading-8 text-muted-foreground"><Icon name="check" size={18} className="mt-1.5 shrink-0 text-primary" />{it}</li>)}
              </ul>
            )
          }
          return <p key={i} className="mt-5 text-[17px] leading-8 text-muted-foreground">{b.t}</p>
        })}

        {post.sources.length > 0 && (
          <section aria-labelledby="sources-title" className="mt-14 border-t border-border pt-8">
            <h2 id="sources-title" className="text-sm font-bold uppercase tracking-wide text-ink">Sources</h2>
            <ul className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
              {post.sources.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </section>
        )}

        {post.related.length > 0 && (
          <section aria-labelledby="next-step-title" className="mt-10 rounded-sm bg-muted p-6 md:p-8">
            <h2 id="next-step-title" className="font-display text-xl font-semibold text-ink">Discuss your next step</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {post.related.map((label) => {
                const to = relatedServiceLinks[label]
                return to && (
                  <li key={label}>
                    <Link to={to} className="inline-flex items-center gap-2 rounded-sm border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary">
                      {label}<Icon name="arrow-up-right" size={14} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
