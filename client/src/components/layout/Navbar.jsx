import { useMobileMenu } from '../../hooks/useMobileMenu.js'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'
import DesktopNav from './nav/DesktopNav.jsx'
import MobileNav from './nav/MobileNav.jsx'

export default function Navbar() {
  const { open, close, toggle } = useMobileMenu()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-yellow-500">
      <div className="container-page flex h-[93px] items-center justify-between">
        <Logo />
        <DesktopNav />
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded text-white lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={toggle}
        >
          <Icon name={open ? 'close' : 'menu'} size={26} />
        </button>
      </div>
      {open && <MobileNav onSelect={close} />}
    </header>
  )
}
