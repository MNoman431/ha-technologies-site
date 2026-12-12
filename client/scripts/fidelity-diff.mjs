// Compare two fingerprints made by fidelity.mjs. Usage: node scripts/fidelity-diff.mjs <live.json> <local.json>
import fs from 'fs'
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))
const key = (s) => (s.heading || `${s.tag}.${s.cls}`).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const bMap = new Map(b.sections.map((s) => [key(s), s]))
console.log(`page height  live=${a.pageHeight}  local=${b.pageHeight}  (${Math.round((b.pageHeight / a.pageHeight - 1) * 100)}%)`)
console.log(`body font    live=${a.bodyFont}  local=${b.bodyFont}\nh-overflow   live=${a.hOverflow}  local=${b.hOverflow}\n`)
let missing = 0
for (const s of a.sections) {
  const m = bMap.get(key(s))
  const name = (s.heading || `${s.tag}.${s.cls}`).slice(0, 44).padEnd(44)
  if (!m) { missing++; console.log(`MISSING  ${name} (live h=${s.height})`); continue }
  const notes = []
  if (Math.abs(m.height - s.height) > Math.max(24, s.height * 0.12)) notes.push(`height ${s.height}→${m.height}`)
  if (s.bg !== m.bg && !/rgba\(0, 0, 0, 0\)/.test(s.bg + m.bg)) notes.push(`bg ${s.bg}→${m.bg}`)
  if (s.headingFont && s.headingFont !== m.headingFont) notes.push(`heading ${s.headingFont}→${m.headingFont}`)
  if (s.padY !== m.padY && s.tag === 'section') notes.push(`padY ${s.padY}→${m.padY}`)
  console.log(`${notes.length ? 'DIFF   ' : 'ok     '} ${name} ${notes.join(' | ')}`)
}
console.log(`\n${missing} live sections with no local match (matched by heading text; renamed headings show as MISSING).`)
