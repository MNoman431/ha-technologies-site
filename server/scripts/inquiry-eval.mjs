// End-to-end test of POST /api/inquiries: validation, PostgreSQL persistence (PGlite, in memory), real SMTP delivery to a local fake
// mail server (so the emails' recipients, Reply-To and escaping are checked), and graceful behaviour when SMTP is down.
// Run: npm run test:inquiry
import net from 'node:net'
import { PGlite } from '@electric-sql/pglite'

// ---- minimal fake SMTP server that records every message ----
const messages = []
const sockets = new Set()
const smtp = net.createServer((sock) => {
  sockets.add(sock); sock.on('close', () => sockets.delete(sock)); sock.on('error', () => {})
  let buf = '', inData = false
  sock.write('220 fake ESMTP\r\n')
  sock.on('data', (chunk) => {
    buf += chunk.toString('utf8')
    for (;;) {
      if (inData) {
        const end = buf.indexOf('\r\n.\r\n')
        if (end === -1) return
        messages.push(buf.slice(0, end)); buf = buf.slice(end + 5); inData = false; sock.write('250 queued\r\n'); continue
      }
      const nl = buf.indexOf('\r\n')
      if (nl === -1) return
      const line = buf.slice(0, nl); buf = buf.slice(nl + 2)
      const cmd = line.slice(0, 4).toUpperCase()
      if (cmd === 'EHLO' || cmd === 'HELO') sock.write('250-fake\r\n250 8BITMIME\r\n')
      else if (cmd === 'DATA') { inData = true; sock.write('354 go\r\n') }
      else if (cmd === 'QUIT') { sock.write('221 bye\r\n'); sock.end() }
      else sock.write('250 ok\r\n')
    }
  })
})
await new Promise((r) => smtp.listen(0, '127.0.0.1', r))

process.env.NODE_ENV = 'development'
process.env.CLIENT_URL = 'http://localhost:5173'
process.env.DISABLE_RATE_LIMIT = '1'
process.env.SMTP_HOST = '127.0.0.1'
process.env.SMTP_PORT = String(smtp.address().port)
process.env.SMTP_SECURE = 'false'
delete process.env.SMTP_USER; delete process.env.SMTP_PASS
process.env.MAIL_FROM = 'HA Technologies <no-reply@example.test>'
process.env.INQUIRY_NOTIFY_TO = 'team@example.test'

const { setQueryRunner, query } = await import('../src/db/index.js')
const pglite = new PGlite()
setQueryRunner(async (text, params) => {
  if (!params || params.length === 0) return { rows: (await pglite.exec(text)).at(-1)?.rows ?? [] }
  return pglite.query(text, params)
})
const { initDatabase } = await import('../src/db/init.js')
await initDatabase()
const { createApp } = await import('../src/app.js')
const server = createApp().listen(0)
const base = `http://localhost:${server.address().port}/api`

let failed = 0
const check = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + extra}`); if (!cond) failed++ }
const post = async (body) => {
  const res = await fetch(`${base}/inquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) })
  return { status: res.status, json: await res.json().catch(() => null) }
}
const rowOf = async (ref) => (await query('SELECT * FROM inquiries WHERE reference = $1', [ref])).rows[0]
const count = async () => (await query('SELECT count(*)::int AS n FROM inquiries')).rows[0].n
// Decode a captured message enough to search its text: unfold quoted-printable.
const decode = (m) => m.replace(/=\r\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
const header = (m, name) => (m.match(new RegExp(`^${name}:\\s*(.+)$`, 'im')) ?? [])[1]
const waitFor = async (fn, ms = 3000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await new Promise((r) => setTimeout(r, 25)) } return false }

const good = {
  services: ['seo', 'websites'],
  answers: { 'seo.seo-state': ['No SEO yet', 'Local search focus'], 'websites.outcome': ['More enquiries'] },
  priority: 'Generate more qualified leads', location: 'Islamabad', industry: 'Real estate',
  about: 'We sell plots and want more serious buyers.', currency: 'PKR', budget: '100K – 500K', start: 'Within a month', link: 'https://example.com/ref',
  name: 'Sara Khan', email: 'Sara.Khan@Example.com', phone: '+92 300 1234567', company: 'Khan Estates',
}

// ---- schema ----
const idx = (await query(`SELECT indexname FROM pg_indexes WHERE tablename = 'inquiries'`)).rows.map((r) => r.indexname)
check('inquiries table has its indexes (reference unique, status, email)', ['inquiries_reference_key', 'inquiries_status_created_idx', 'inquiries_email_created_idx'].every((n) => idx.includes(n)), idx.join())

// ---- validation ----
let r = await post({})
check('empty body -> 422 with a message per required field', r.status === 422 && ['services', 'priority', 'location', 'about', 'name', 'email'].every((f) => r.json.fields?.[f]), JSON.stringify(r.json))
r = await post({ ...good, services: ['seo', 'not-a-service'] })
check('unknown service id -> 422 (services)', r.status === 422 && r.json.fields?.services)
r = await post({ ...good, email: 'nope' }); check('bad email -> 422', r.status === 422 && r.json.fields?.email)
r = await post({ ...good, link: 'javascript:alert(1)' }); check('non-http link -> 422', r.status === 422 && r.json.fields?.link)
r = await post({ ...good, phone: 'call me maybe' }); check('bad phone -> 422', r.status === 422 && r.json.fields?.phone)
r = await post({ ...good, about: 'x'.repeat(5001) }); check('about over 5,000 chars -> 422', r.status === 422 && r.json.fields?.about)
r = await post('{not json'); check('invalid JSON -> 400', r.status === 400)
check('nothing was saved by the rejected requests', (await count()) === 0)

// ---- success path: DB + both emails ----
r = await post(good)
check('valid enquiry -> 201 with a reference and confirmation flag', r.status === 201 && /^HA-[A-Z2-9]{6}$/.test(r.json.reference) && r.json.confirmationEmailSent === true, JSON.stringify(r.json))
const ref = r.json?.reference
const row = await rowOf(ref)
check('row persisted: services array, answers jsonb, contact details, email lowercased', row && row.services.join() === 'seo,websites' && row.answers['seo.seo-state']?.length === 2 && row.email === 'sara.khan@example.com' && row.name === 'Sara Khan' && row.company === 'Khan Estates' && row.start_timing === 'Within a month' && row.budget === '100K – 500K', JSON.stringify(row))
check('status starts as "new"; both emails recorded as sent', row.status === 'new' && row.team_email_status === 'sent' && row.confirmation_email_status === 'sent', `${row.status}/${row.team_email_status}/${row.confirmation_email_status}`)
check('two emails reached the SMTP server', await waitFor(() => messages.length === 2), `got ${messages.length}`)
const team = messages.find((m) => /^To:.*team@example\.test/im.test(m))
const user = messages.find((m) => /^To:.*sara\.khan@example\.com/im.test(m))
check('team notification: addressed to the team, Reply-To is the visitor, subject carries the reference', !!team && /sara\.khan@example\.com/i.test(header(team, 'Reply-To') ?? '') && decode(header(team, 'Subject') ?? '').includes(ref), team ? header(team, 'Subject') : 'none')
check('team notification lists services, answers and the brief', !!team && ['SEO, Websites', 'No SEO yet', 'We sell plots', '+92 300 1234567'].every((s) => decode(team).includes(s)))
check('confirmation: sent to the visitor, says thanks, quotes the reference and next steps', !!user && decode(user).includes('Thanks for getting in touch') && decode(user).includes(ref) && /within one working day/i.test(decode(user)))

// ---- hostile input ----
messages.length = 0
r = await post({ ...good, email: 'eve@example.com', name: 'Eve <b>x</b>', about: '<script>alert(1)</script> & more' })
check('markup in name/brief is accepted as plain text', r.status === 201, JSON.stringify(r.json))
await waitFor(() => messages.length === 2)
// Only the text/html part is rendered by mail clients; the text/plain part legitimately keeps the raw characters.
const fullTeam = decode(messages.find((m) => /^To:.*team@example\.test/im.test(m)) ?? '')
const htmlTeam = fullTeam.slice(fullTeam.search(/Content-Type: text\/html/i))
check('team email HTML escapes user markup (no live <script> or <b>)', htmlTeam.includes('&lt;script&gt;') && !htmlTeam.includes('<script>') && !htmlTeam.includes('<b>x</b>') && htmlTeam.includes('&amp; more'))
messages.length = 0
r = await post({ ...good, email: 'mallory@example.com', name: 'Mallory\r\nBcc: victim@example.com' })
await waitFor(() => messages.length === 2)
check('CRLF in the name cannot inject a Bcc header', r.status === 201 && messages.length === 2 && messages.every((m) => !/^Bcc:/im.test(m)), `bcc headers: ${messages.filter((m) => /^Bcc:/im.test(m)).length}`)
const before = await count()
r = await post({ ...good, email: 'bot@example.com', botcheck: 'http://spam.example' })
check('honeypot filled -> looks like success but nothing is saved or sent', r.status === 201 && (await count()) === before)
r = await post({ ...good, email: 'big@example.com', about: 'é'.repeat(4900), answers: Object.fromEntries(Array.from({ length: 200 }, (_, k) => [`seo.q${k}`, ['a']])) })
check('a long brief with many answers fits the body limit; answers are capped', r.status === 201 && Object.keys((await rowOf(r.json.reference)).answers).length <= 60, JSON.stringify(r.json))

// ---- abuse guard ----
const dup = { ...good, email: 'repeat@example.com' }
const codes = []
for (let k = 0; k < 4; k++) codes.push((await post(dup)).status)
check('4th request from one address within an hour -> 429 (first three saved)', codes.join() === '201,201,201,429', codes.join())

// ---- SMTP down: the lead must still be saved ----
await new Promise((resolve) => { for (const s of sockets) s.destroy(); smtp.close(resolve) })
r = await post({ ...good, email: 'late@example.com' })
check('SMTP down -> still 201 (lead saved), confirmation flag false', r.status === 201 && r.json.confirmationEmailSent === false, JSON.stringify(r.json))
const late = await rowOf(r.json.reference)
check('row exists and both email statuses are "failed"', late && late.team_email_status === 'failed' && late.confirmation_email_status === 'failed', late ? `${late.team_email_status}/${late.confirmation_email_status}` : 'no row')
check('no secrets or SMTP details in the response', !/smtp|127\.0\.0\.1|ECONNREFUSED/i.test(JSON.stringify(r.json)))

server.close()
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll inquiry checks passed.')
process.exit(failed ? 1 : 0)
