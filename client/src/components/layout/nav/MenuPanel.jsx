import { motion } from 'framer-motion'
import Icon from '../../ui/Icon.jsx'
import SmartLink from '../../ui/SmartLink.jsx'

const panelMotion = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.12 } },
}

/** Thin up-right arrow at the end of a dropdown link; it nudges toward the corner when the link (the "group") is hovered or focused. */
function LinkArrow() {
  return (
    <Icon
      name="arrow-up-right"
      size={15}
      strokeWidth={1.5}
      aria-hidden="true"
      className="shrink-0 text-muted-foreground transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:text-primary motion-reduce:transition-none"
    />
  )
}

const linkClass = 'group flex items-center justify-between gap-3 px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:bg-muted focus-visible:text-primary'

/** Small single-column dropdown (Company, Product). */
export function CompactMenu({ id, items, onSelect }) {
  return (
    <motion.div id={id} {...panelMotion} className="absolute left-0 top-full z-50 w-[245px] border border-border bg-white py-2 shadow-pop">
      <ul>
        {items.map((i) => (
          <li key={i.href}><SmartLink href={i.href} onClick={onSelect} className={linkClass}><span>{i.label}</span><LinkArrow /></SmartLink></li>
        ))}
      </ul>
    </motion.div>
  )
}

/** Full-width grouped menu (Services). Scrolls inside itself on short screens. */
export function MegaMenu({ id, groups, onSelect }) {
  return (
    <motion.div id={id} {...panelMotion} className="absolute inset-x-0 top-full z-50 max-h-[calc(100vh-94px)] overflow-y-auto border-b border-border bg-white shadow-pop">
      <div className="container-page grid gap-x-8 gap-y-6 py-6 lg:grid-cols-3 xl:grid-cols-4">
        {groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h3 className="mb-2 border-b border-border pb-2 text-xs font-semibold uppercase tracking-wide text-primary">{g.title}</h3>
            <ul>
              {g.items.map((i) => (
                <li key={i.href}>
                  <SmartLink href={i.href} onClick={onSelect} className="group -mx-2 flex items-start justify-between gap-3 rounded-sm px-2 py-1.5 transition-colors hover:bg-muted focus-visible:bg-muted">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink transition-colors group-hover:text-primary">{i.label}</span>
                      <span className="block text-[13px] leading-5 text-muted-foreground">{i.description}</span>
                    </span>
                    <span className="mt-1"><LinkArrow /></span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </motion.div>
  )
}
