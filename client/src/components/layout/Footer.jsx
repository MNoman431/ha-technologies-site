import { footerColumns, legalLinks, offices, site, socialLinks } from '../../data/siteData.js'
import SmartLink from '../ui/SmartLink.jsx'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'
import TextLink from '../ui/TextLink.jsx'

export default function Footer() {
  return (
    <footer className="site-footer bg-ink-deep pb-[22px] pt-[51px] text-on-ink">
      <div className="container-page grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-10 xl:gap-x-20 xl:grid-cols-[321px_220px_244px_1fr]">
        <div>
          <Logo dark />
          <p className="mt-6 max-w-xs leading-[26.5px] text-ink-muted">
            {site.tagline}<br />{site.description}
          </p>
          <a href={`mailto:${site.email}`} className="text-on-ink hover:underline">{site.email}</a>
          <ul className="mt-5 flex gap-5 text-sm text-ink-muted">
            {socialLinks.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer" className="hover:text-teal">{s.label}</a></li>
            ))}
          </ul>
        </div>

        {footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="font-display text-lg font-normal">{col.title}</h3>
            <ul className="mt-3 text-sm text-ink-muted">
              {col.links.map((l) => <li key={l.label} className="py-[7px]"><SmartLink href={l.href} className="hover:text-teal">{l.label}</SmartLink></li>)}
            </ul>
          </nav>
        ))}
      </div>

      <div className="container-page mt-[66px]"><div className="border-t border-white/15 pt-[44px]">
        <ul className="grid gap-10 md:grid-cols-3 md:gap-x-11">
          {offices.map((o) => (
            <li key={o.city}>
              <p className="flex items-center gap-3 text-sm text-teal"><Icon name="pin" size={16} />{o.label[0].toUpperCase() + o.label.slice(1).replace(/^(\w+) office$/, '$1 Office')}</p>
              <h3 className="mt-4 font-display text-2xl font-normal">{o.city}</h3>
              <address className="mt-3 min-h-[48px] not-italic text-sm leading-6 text-ink-muted">{o.address}</address>
              <p className="mt-3"><a href={o.phoneHref} className="hover:text-teal">{o.phone}</a></p>
              <TextLink href={o.mapUrl} className="mt-3 !font-normal !text-teal">Get direction</TextLink>
            </li>
          ))}
        </ul>
      </div></div>

      <div className="container-page mt-[34px]"><div className="grid gap-2 border-t border-white/15 pt-6 text-xs text-ink-muted sm:grid-cols-3">
        <p>© {new Date().getFullYear()} HA Technologies. All rights reserved.</p>
        <p className="sm:text-center">
          {legalLinks.map((l, i) => (
            <span key={l.label}>{i > 0 && ' · '}<SmartLink href={l.href} className="hover:text-teal">{l.label}</SmartLink></span>
          ))}
        </p>
        <p className="sm:text-right">Islamabad · New York · Dubai</p>
      </div></div>
    </footer>
  )
}
