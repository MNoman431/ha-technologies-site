import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { navCta, navItems } from '../../../data/navData.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { useDismiss } from '../../../hooks/useDismiss.js'
import Button from '../../ui/Button.jsx'
import Icon from '../../ui/Icon.jsx'
import SmartLink from '../../ui/SmartLink.jsx'
import { CompactMenu, MegaMenu } from './MenuPanel.jsx'

const HOVER_CLOSE_MS = 160

const isActivePath = (pathname, href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

function MenuItem({ item, open, active, onToggle, onOpen, onScheduleClose, onClose }) {
  const { menu } = item
  const panelId = `${item.id}-menu`
  const lit = open || active
  const mouseOnly = (fn) => (e) => e.pointerType === 'mouse' && fn()

  return (
    <div
      className={`flex h-[93px] items-center ${menu.type === 'compact' ? 'relative' : ''}`}
      onPointerEnter={mouseOnly(onOpen)}
      onPointerLeave={mouseOnly(onScheduleClose)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && onClose()}
    >
      <SmartLink href={item.href} onClick={onClose} className={`font-semibold transition-colors hover:text-primary ${lit ? 'text-primary' : 'text-ink'}`}>
        {item.label}
      </SmartLink>
      <button
        type="button"
        id={`${item.id}-toggle`}
        aria-label={`Explore ${item.label.toLowerCase()} menu`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`grid h-9 w-8 place-items-center rounded-sm transition-colors hover:text-primary ${lit ? 'text-primary' : 'text-ink'}`}
      >
        <Icon name="chevron" size={16} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (menu.type === 'mega'
          ? <MegaMenu id={panelId} groups={menu.groups} onSelect={onClose} />
          : <CompactMenu id={panelId} items={menu.items} onSelect={onClose} />)}
      </AnimatePresence>
    </div>
  )
}

/** Desktop nav: click the chevron (or hover with a mouse) to open; Escape / outside click / link select closes. */
export default function DesktopNav() {
  const [openId, setOpenId] = useState(null)
  const { pathname } = useLocation()
  const rootRef = useRef(null)
  const timer = useRef(null)
  const openedBy = useRef('click') // 'hover' | 'click' — a click on a hover-opened menu pins it open

  const { isAuthenticated, ready } = useAuth()
  const cancelClose = () => clearTimeout(timer.current)
  const close = useCallback(() => { clearTimeout(timer.current); setOpenId(null) }, [])
  const open = (id, by = 'click') => { cancelClose(); openedBy.current = by; setOpenId(id) }
  const scheduleClose = () => {
    cancelClose()
    if (openedBy.current === 'click') return // pinned by click/keyboard: only Escape, outside click or selection closes it
    timer.current = setTimeout(() => setOpenId(null), HOVER_CLOSE_MS)
  }
  const toggle = (id) => {
    if (openId !== id) return open(id)
    if (openedBy.current === 'hover') { openedBy.current = 'click'; return } // pin instead of closing
    close()
  }

  useDismiss(rootRef, openId !== null, (reason) => {
    if (reason === 'escape') document.getElementById(`${openId}-toggle`)?.focus()
    close()
  })
  useEffect(close, [pathname, close])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <nav ref={rootRef} aria-label="Primary" className="hidden items-center gap-4 lg:flex xl:gap-6">
      {navItems.map((item) =>
        item.menu ? (
          <MenuItem
            key={item.id}
            item={item}
            open={openId === item.id}
            active={isActivePath(pathname, item.href)}
            onToggle={() => toggle(item.id)}
            onOpen={() => open(item.id, 'hover')}
            onScheduleClose={scheduleClose}
            onClose={close}
          />
        ) : (
          <SmartLink
            key={item.id}
            href={item.href}
            onClick={close}
            className={`font-semibold transition-colors hover:text-primary ${isActivePath(pathname, item.href) ? 'text-primary' : 'text-ink'}`}
          >
            {item.label}
          </SmartLink>
        ),
      )}
      {ready && (
        <SmartLink href={isAuthenticated ? '/account' : '/login'} onClick={close} className={`font-semibold transition-colors hover:text-primary ${isActivePath(pathname, isAuthenticated ? '/account' : '/login') ? 'text-primary' : 'text-ink'}`}>
          {isAuthenticated ? 'Account' : 'Log in'}
        </SmartLink>
      )}
      <Button as="a" href={navCta.href} className="ml-2">{navCta.label}</Button>
    </nav>
  )
}
