// Capture a site (live or local) as viewport tiles + a JSON "layout fingerprint" for fidelity checks.
// Usage: node scripts/fidelity.mjs <live|local|URL> <outDir> [--widths=1440,390] [--label=name]
import { chromium } from 'playwright-core'
import fs from 'fs'
import path from 'path'

const [target, outDir, ...flags] = process.argv.slice(2)
if (!target || !outDir) { console.error('usage: node scripts/fidelity.mjs <live|local|URL> <outDir> [--widths=1440,390]'); process.exit(1) }
const opt = (k, d) => (flags.find((f) => f.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=')[1]
const URLS = { live: 'https://hatechnologies.net/', local: 'http://localhost:5173/' }
const url = URLS[target] ?? target
const label = opt('label', URLS[target] ? target : 'site')
const widths = opt('widths', '1440,390').split(',').map(Number)

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH
  const root = path.join(process.env.LOCALAPPDATA ?? '', 'ms-playwright')
  const dirs = fs.existsSync(root) ? fs.readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse() : []
  for (const d of dirs) { const p = path.join(root, d, 'chrome-win64', 'chrome.exe'); if (fs.existsSync(p)) return p }
  throw new Error('Chromium not found. Run: npx playwright-core install chromium  (or set CHROME_PATH)')
}

fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ executablePath: findChrome(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

for (const width of widths) {
  const height = width > 700 ? 900 : 844
  const ctx = await browser.newContext({ viewport: { width, height } })
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'commit', timeout: 90000 })
  await page.waitForSelector('header', { timeout: 60000 })
  await page.waitForTimeout(6000) // fonts, WebGL and entrance animations settle
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })
  const cdp = await ctx.newCDPSession(page) // CDP screenshots don't block on slow web fonts

  const total = await page.evaluate(() => document.documentElement.scrollHeight)
  const tiles = Math.ceil(total / height)
  for (let i = 0; i < tiles; i++) {
    await page.evaluate((y) => scrollTo(0, y), i * height)
    await page.waitForTimeout(700) // scroll-reveal animations
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(outDir, `${label}-${width}-${String(i + 1).padStart(2, '0')}.png`), Buffer.from(data, 'base64'))
  }

  const fingerprint = await page.evaluate(() => {
    const px = (v) => Math.round(parseFloat(v))
    const sections = [...document.querySelectorAll('header, main > *, section, footer')]
      .filter((e, i, a) => a.indexOf(e) === i && e.getBoundingClientRect().height > 30)
      .map((e) => {
        const r = e.getBoundingClientRect(), c = getComputedStyle(e)
        const h = e.querySelector('h1,h2'); const hc = h && getComputedStyle(h)
        return {
          tag: e.tagName.toLowerCase(), cls: (e.className?.toString() ?? '').slice(0, 50),
          top: Math.round(r.top + scrollY), height: Math.round(r.height), bg: c.backgroundColor, color: c.color,
          padY: `${px(c.paddingTop)}/${px(c.paddingBottom)}`,
          heading: h ? h.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) : '',
          headingFont: hc ? `${px(hc.fontSize)}px/${hc.fontWeight} ${hc.fontFamily.split(',')[0].replace(/"/g, '')}` : '',
        }
      })
    const body = getComputedStyle(document.body)
    return { title: document.title, pageHeight: document.documentElement.scrollHeight, hOverflow: document.documentElement.scrollWidth > innerWidth, bodyFont: body.fontFamily.split(',')[0].replace(/"/g, ''), bodyColor: body.color, sections }
  })
  fs.writeFileSync(path.join(outDir, `${label}-${width}.json`), JSON.stringify(fingerprint, null, 1))
  console.log(`${label} @${width}: ${tiles} tiles, page height ${fingerprint.pageHeight}px, ${fingerprint.sections.length} sections, overflow=${fingerprint.hOverflow}`)
  await ctx.close()
}
await browser.close()
