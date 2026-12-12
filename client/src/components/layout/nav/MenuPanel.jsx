import { motion } from 'framer-motion'
import SmartLink from '../../ui/SmartLink.jsx'

const panelMotion = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.12 } },
}

const linkClass = 'block px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-primary'

/** Small single-column dropdown (Company, Product). */
export function CompactMenu({ id, items, onSelect }) {
  return (
    <motion.div id={id} {...panelMotion} className="absolute left-0 top-full z-50 w-[245px] border border-border bg-white py-2 shadow-pop">
      <ul>
        {items.map((i) => (
          <li key={i.href}><SmartLink href={i.href} onClick={onSelect} className={linkClass}>{i.label}</SmartLink></li>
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
                  <SmartLink href={i.href} onClick={onSelect} className="-mx-2 block rounded-sm px-2 py-1.5 transition-colors hover:bg-muted">
                    <span className="block text-sm font-semibold text-ink">{i.label}</span>
                    <span className="block text-[13px] leading-5 text-muted-foreground">{i.description}</span>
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
