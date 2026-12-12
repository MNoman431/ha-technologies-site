// Flat catalog of every service in the mega-menu, derived from navData so the menu, routes,
// hub page and "related services" can never drift apart. Page content lives in data/services/<slug>.json.
import { navItems } from './navData.js'

const menu = navItems.find((n) => n.id === 'services').menu

export const serviceGroups = menu.groups

const slugOf = (href) => href.replace(/\//g, '')

export const serviceCatalog = serviceGroups.flatMap((group) =>
  group.items.map((i) => ({ ...i, slug: slugOf(i.href), group: group.title })),
)

export const findService = (slug) => serviceCatalog.find((s) => s.slug === slug)
export const findServiceByLabel = (label) => serviceCatalog.find((s) => s.label.toLowerCase() === label.toLowerCase())

/** Up to `limit` related services: the page's own "connected expertise" list, topped up from its group. */
export function relatedServices(service, labels = [], limit = 4) {
  const picked = labels.map(findServiceByLabel).filter((s) => s && s.slug !== service.slug)
  const fill = serviceCatalog.filter((s) => s.group === service.group && s.slug !== service.slug && !picked.includes(s))
  return [...picked, ...fill].slice(0, limit)
}
