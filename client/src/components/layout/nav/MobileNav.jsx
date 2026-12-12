import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { AnimatePresence, motion } from 'framer-motion'
import { navCta, navItems } from '../../../data/navData.js'
import Button from '../../ui/Button.jsx'
import Icon from '../../ui/Icon.jsx'
import SmartLink from '../../ui/SmartLink.jsx'

const rowClass = 'block py-3.5 text-lg font-semibold text-ink'
const subLink = 'block py-2 text-muted-foreground active:text-primary'

function SubMenu({ menu, onSelect }) {
  const groups = menu.type === 'mega' ? menu.groups : [{ title: null, items: menu.items }]
  return (
    <div className="space-y-4 pb-4 pl-4">
      {groups.map((g) => (
        <div key={g.title ?? 'links'}>
          {g.title && <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">{g.title}</p>}
          <ul>
            {g.items.map((i) => (
              <li key={i.href}><SmartLink href={i.href} onClick={onSelect} className={subLink}>{i.label}</SmartLink></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** Mobile menu: Company / Services / Product are single-open accordions; the label still links to its page. */
export default function MobileNav({ onSelect }) {
  const { isAuthenticated } = useAuth()
  const [expanded, setExpanded] = useState(null)

  return (
    <nav id="mobile-menu" aria-label="Mobile" className="max-h-[calc(100dvh-94px)] overflow-y-auto overscroll-contain border-t border-border bg-white lg:hidden">
      <ul className="container-page py-3">
        {navItems.map((item) => {
          const isOpen = expanded === item.id
          return (
            <li key={item.id} className="border-b border-border/60">
              {item.menu ? (
                <>
                  <div className="flex items-center justify-between">
                    <SmartLink href={item.href} onClick={onSelect} className={`${rowClass} flex-1`}>{item.label}</SmartLink>
                    <button
                      type="button"
                      aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${item.label.toLowerCase()} menu`}
                      aria-expanded={isOpen}
                      aria-controls={`m-${item.id}`}
                      onClick={() => setExpanded(isOpen ? null : item.id)}
                      className="grid h-11 w-11 place-items-center text-ink"
                    >
                      <Icon name="chevron" size={20} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''}`} />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`m-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <SubMenu menu={item.menu} onSelect={onSelect} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <SmartLink href={item.href} onClick={onSelect} className={rowClass}>{item.label}</SmartLink>
              )}
            </li>
          )
        })}
        <li className="border-b border-border/60">
          <SmartLink href={isAuthenticated ? '/account' : '/login'} onClick={onSelect} className={rowClass}>{isAuthenticated ? 'Account' : 'Log in'}</SmartLink>
        </li>
        <li className="pb-2 pt-5"><Button as="a" href={navCta.href} onClick={onSelect} className="w-full">{navCta.label}</Button></li>
      </ul>
    </nav>
  )
}
