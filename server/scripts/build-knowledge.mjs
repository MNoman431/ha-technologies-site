// Builds src/knowledge/kb.json — the chunked knowledge base the chatbot retrieves from — out of the
// site's own content (client/src/data). Re-run after content changes:  npm run build:kb
import fs from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const data = path.join(root, 'client/src/data')
const load = (f) => import(pathToFileURL(path.join(data, f)).href)
const json = (f) => JSON.parse(fs.readFileSync(path.join(data, f), 'utf8'))

const MAX = 800
const SKIP_KEYS = new Set(['href', 'icon', 'id', 'number', 'image', 'slug', 'path', 'mapUrl', 'phoneHref', 'to', 'cta', 'primaryCta', 'secondaryCta', 'button', 'captions', 'names'])

/** Flatten any content object to readable sentences (skipping links/icons/ids). */
function textOf(v) {
  if (v == null) return []
  if (typeof v === 'string') return [v.replace(/\s+/g, ' ').trim()].filter(Boolean)
  if (Array.isArray(v)) return v.flatMap(textOf)
  if (typeof v === 'object') return Object.entries(v).filter(([k]) => !SKIP_KEYS.has(k)).flatMap(([, x]) => textOf(x))
  return []
}
const joinText = (parts) => parts.map((p) => (/[.!?:]$/.test(p) ? p : p + '.')).join(' ')

/** Split text on sentence boundaries into pieces <= MAX chars. */
function split(text) {
  if (text.length <= MAX) return [text]
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) ?? [text]
  const out = []
  let cur = ''
  for (const s of sentences) {
    if ((cur + s).length > MAX && cur) { out.push(cur.trim()); cur = '' }
    cur += s
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

const docs = []
const add = (title, url, type, units) => docs.push({ title, url, type, units: units.filter((u) => u.text && u.text.length > 20) })

// ---- services (38 pages) ----
const { serviceCatalog } = await load('serviceCatalog.js')
for (const s of serviceCatalog) {
  const page = json(`services/${s.slug}.json`)
  const units = [{ heading: 'Overview', text: `${s.label}: ${s.description}. ${page.intro}` }]
  for (const sec of page.sections) {
    if (sec.kind === 'faq') for (const f of sec.faq) units.push({ heading: f.q, text: `${f.q} ${f.a}` })
    else if (sec.kind === 'cards' || sec.kind === 'steps') {
      units.push({ heading: sec.title, text: joinText([sec.title, sec.intro, ...sec.items.map((i) => `${i.title}${i.text ? ' - ' + i.text : ''}${i.bullets ? ' - ' + i.bullets.join(' ') : ''}`), sec.outro].filter(Boolean)) })
    } else if (sec.kind === 'summary' || sec.kind === 'text') units.push({ heading: sec.title, text: joinText([sec.title, ...(sec.paragraphs ?? [])]) })
  }
  add(s.label, s.href, 'service', units)
}

// ---- products ----
const { products } = await load('productsData.js')
for (const p of products) {
  const units = [{ heading: 'Overview', text: joinText([p.title, p.intro]) }]
  for (const sec of p.sections) units.push({ heading: sec.title, text: joinText([sec.title, sec.intro, ...(sec.paragraphs ?? []), ...(sec.items ?? []).map((i) => `${i.title} - ${i.text}`)].filter(Boolean)) })
  add(p.label, p.path, 'product', units)
}

// ---- company pages ----
const pages = await load('pagesData.js')
const site = await load('siteData.js')
add('About HA Technologies', '/about-us/', 'company', [
  { heading: 'About', text: joinText(textOf([pages.aboutPage.hero, pages.aboutPage.intro, pages.aboutPage.whole])) },
  { heading: 'Expertise', text: joinText(textOf(pages.expertise)) },
])
add('Our offices and contact details', '/about-us/', 'contact', [{
  heading: 'Offices',
  text: joinText([`HA Technologies email: ${site.site.email}`, `Phone: ${site.site.phone}`, ...site.offices.map((o) => `${o.city} (${o.label}): ${o.address}. Phone ${o.phone}`)]),
}])
add('Our team', '/team/', 'company', [
  { heading: 'Leadership', text: joinText(['Leadership team of HA Technologies', ...pages.teamPage.groups[0].people.map(([n, r]) => `${n}, ${r}`)]) },
  { heading: 'Managers and leads', text: joinText(['Managers and team leads', ...pages.teamPage.groups[1].people.map(([n, r]) => `${n}, ${r}`)]) },
  { heading: 'Disciplines', text: joinText([`The wider team of about ${pages.teamPage.groups[2].people.length + 13} people covers web development, software development, SEO, social media, graphic design, video editing, production and HR`, pages.teamPage.learning.body]) },
])
add('Careers at HA Technologies', '/careers/', 'company', [
  { heading: 'Careers', text: joinText(textOf([pages.careersPage.hero, pages.careersPage.culture, pages.careersPage.disciplines])) },
  { heading: 'Hiring process', text: joinText(textOf([pages.careersPage.openings.empty, pages.careersPage.openings.steps, pages.careersPage.application.note, pages.careersPage.application.privacy])) },
])
add('Our history', '/our-history/', 'company', [{ heading: 'History', text: joinText(textOf([pages.historyPage.hero, pages.historyPage.timeline])) }])
add('Our clients', '/our-clients/', 'company', [{ heading: 'Clients and reach', text: joinText(textOf([pages.clientsPage.hero, pages.clientsPage.trust, pages.clientsPage.reach])) }])
add('Case studies', '/case-studies/', 'case-study', [
  { heading: 'Overview', text: joinText(textOf([pages.caseStudiesPage.hero, pages.caseStudiesPage.intro, pages.caseStudiesPage.method])) },
  ...pages.caseStudies.map((c) => ({ heading: c.title, text: joinText([c.category, c.title, c.summary]) })),
])

// ---- home page content ----
const c = await load('contentData.js')
add('HA Technologies overview', '/', 'home', [
  { heading: 'Who we are', text: joinText(textOf([c.hero, c.stats, c.intro, c.about])) },
  { heading: 'Marketing', text: joinText(textOf(c.marketing)) },
  { heading: 'Creative production', text: joinText(textOf(c.creative)) },
  { heading: 'Local expertise (Islamabad)', text: joinText(textOf(c.local)) },
  { heading: 'AI', text: joinText(textOf(c.ai)) },
  { heading: 'How we work', text: joinText(textOf(c.process)) },
  { heading: 'Technology stack', text: joinText(textOf(c.tech)) },
  { heading: 'Industries', text: joinText(textOf([c.industries, c.affiliations])) },
  ...c.faq.items.map((f) => ({ heading: f.q, text: `${f.q} ${f.a}` })),
])
add('CRM', '/products/crm/', 'product', [{ heading: 'CRM', text: joinText(textOf(c.crm)) }])

// ---- blog (by section) ----
const blogDir = path.join(data, 'blog')
for (const f of fs.readdirSync(blogDir).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
  const post = JSON.parse(fs.readFileSync(path.join(blogDir, f), 'utf8'))
  const units = []
  let heading = post.title, buf = []
  const flush = () => { if (buf.length) units.push({ heading, text: joinText([heading, ...buf]) }); buf = [] }
  for (const b of post.body) {
    if (b.k === 'h2') { flush(); heading = b.t } else if (b.k === 'p') buf.push(b.t); else if (b.k === 'ul') buf.push(...b.items)
  }
  flush()
  add(post.title, `/tech-news/${post.slug}/`, 'blog', units)
}

// ---- chunk ----
// Every chunk gets a STABLE key (page + section, not its position) and a content hash. The vector index uses them to
// re-embed only what changed, and never duplicate rows when the site content is rebuilt.
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
const seenKeys = new Map()
const uniqueKey = (url, section) => {
  const base = `${url}#${slug(section)}`
  const n = seenKeys.get(base) ?? 0
  seenKeys.set(base, n + 1)
  return n ? `${base}~${n + 1}` : base // two sections with the same heading on one page keep distinct, repeatable keys
}
const chunks = []
for (const d of docs) {
  for (const u of d.units) {
    split(u.text).forEach((text, i, arr) => {
      const section = arr.length > 1 ? `${u.heading} (${i + 1}/${arr.length})` : u.heading
      const key = uniqueKey(d.url, section)
      const hash = crypto.createHash('sha256').update(`${d.title}\n${section}\n${text}`).digest('hex').slice(0, 24)
      chunks.push({ id: chunks.length, key, hash, title: d.title, section, url: d.url, type: d.type, text })
    })
  }
}

const out = path.join(root, 'server/src/knowledge/kb.json')
fs.writeFileSync(out, JSON.stringify({ builtAt: new Date().toISOString(), chunks }))
const byType = chunks.reduce((m, x) => ((m[x.type] = (m[x.type] ?? 0) + 1), m), {})
const lens = chunks.map((x) => x.text.length)
console.log(`kb.json: ${chunks.length} chunks from ${docs.length} documents (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`)
console.log('by type:', byType)
console.log(`chunk length: min ${Math.min(...lens)}, avg ${Math.round(lens.reduce((a, b) => a + b, 0) / lens.length)}, max ${Math.max(...lens)}`)
