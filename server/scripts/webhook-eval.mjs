/**
 * Offline test for POST /api/webhooks/clickup. Runs the real Express app (so the raw-body-before-json ordering is covered),
 * with ClickUp and GitHub stubbed: no network, no real tokens. Run: npm run test:webhook
 */
import crypto from 'node:crypto'
import { createApp } from '../src/app.js'
import { env } from '../src/config/env.js'

const SECRET = 'test-webhook-secret-not-real'
const CU_TOKEN = 'pk_test_clickup_token_not_real'
const GH_TOKEN = 'github_pat_test_token_not_real'
Object.assign(env.clickup, { webhookSecret: SECRET, apiToken: CU_TOKEN, githubToken: GH_TOKEN, listId: '1100400000013542', tag: 'ai-ui', repo: 'MNoman431/ha-technologies-site', dispatchEvent: 'clickup-ui-task' })

const results = []
const check = (name, ok, extra = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + extra}`) }

// ---- stubs for the two outside services, recorded so tests can assert on them ----
const realFetch = globalThis.fetch
let calls = []
let clickupTask // what GET /task/<id> returns
let githubStatus = 204
globalThis.fetch = async (url, init = {}) => {
  const u = String(url)
  if (u.startsWith('http://127.0.0.1')) return realFetch(url, init)
  calls.push({ url: u, init })
  if (u.startsWith('https://api.clickup.com/')) {
    if (clickupTask === 404) return new Response('{}', { status: 404 })
    if (clickupTask === 500) return new Response('boom', { status: 500 })
    return new Response(JSON.stringify(clickupTask), { status: 200 })
  }
  if (u.startsWith('https://api.github.com/')) return new Response(githubStatus === 204 ? null : JSON.stringify({ message: `Bad credentials ${GH_TOKEN}` }), { status: githubStatus })
  throw new Error('unexpected outbound call: ' + u)
}
const logs = []
for (const m of ['log', 'warn', 'error']) { const o = console[m].bind(console); console[m] = (...a) => { const t = a.join(' '); if (t.startsWith('[clickup]')) logs.push(t); else o(...a) } }

const server = createApp().listen(0, '127.0.0.1')
await new Promise((r) => server.once('listening', r))
const base = `http://127.0.0.1:${server.address().port}/api/webhooks/clickup`

const sign = (raw, secret = SECRET) => crypto.createHmac('sha256', secret).update(raw).digest('hex')
async function post(payload, { signature, raw = typeof payload === 'string' ? payload : JSON.stringify(payload), headers = {} } = {}) {
  calls = []
  const res = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Signature': signature ?? sign(raw), ...headers }, body: raw })
  const text = await res.text().catch(() => '')
  let body = {}; try { body = JSON.parse(text) } catch { /* not JSON */ }
  return { status: res.status, body, text }
}
const task = (over = {}) => ({ id: 'abc123', name: 'Make the navbar black', markdown_description: 'Use bg-black on the header', list: { id: '1100400000013542' }, tags: [{ name: 'ai-ui' }], status: { type: 'open' }, ...over })
const created = { event: 'taskCreated', task_id: 'abc123', webhook_id: 'w1' }
const dispatches = () => calls.filter((c) => c.url.startsWith('https://api.github.com/'))

// 1. happy path
clickupTask = task()
let r = await post(created)
check('signed taskCreated for a tagged task in our list -> 202 dispatched', r.status === 202 && r.body.dispatched === true, JSON.stringify(r))
const d = dispatches()[0]
const sent = d && JSON.parse(d.init.body)
check('GitHub got exactly one repository_dispatch to the right repo', dispatches().length === 1 && d.url === 'https://api.github.com/repos/MNoman431/ha-technologies-site/dispatches')
check('event_type + payload carry task_id, task_title, more_detail', sent?.event_type === 'clickup-ui-task' && sent.client_payload.task_id === 'abc123' && sent.client_payload.task_title === 'Make the navbar black' && sent.client_payload.more_detail === 'Use bg-black on the header', JSON.stringify(sent))
check('GitHub call authenticated with the dispatch token; ClickUp call with the ClickUp token', d?.init.headers.Authorization === `Bearer ${GH_TOKEN}` && calls.find((c) => c.url.includes('clickup.com'))?.init.headers.Authorization === CU_TOKEN)
r = await post({ event: 'taskTagUpdated', task_id: 'abc123' }); check('taskTagUpdated -> 202', r.status === 202)
r = await post({ event: 'taskUpdated', task_id: 'abc123' }); check('taskUpdated -> 202', r.status === 202)
clickupTask = task({ tags: [{ name: 'AI-UI' }] }); r = await post(created); check('tag match is case-insensitive', r.status === 202)

// 2. authentication
clickupTask = task()
r = await post(created, { signature: 'deadbeef' }); check('wrong signature -> 401, nothing called', r.status === 401 && calls.length === 0)
r = await post(created, { signature: sign(JSON.stringify(created), 'another-secret') }); check('signature made with another secret -> 401', r.status === 401 && calls.length === 0)
r = await post(created, { raw: JSON.stringify({ ...created, task_id: 'zzz999' }), signature: sign(JSON.stringify(created)) }); check('body changed after signing -> 401', r.status === 401 && calls.length === 0)
calls = []; const noHeader = await fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(created) }); check('no X-Signature header -> 401', noHeader.status === 401 && calls.length === 0)
r = await post(created, { signature: sign(JSON.stringify(created)).toUpperCase() }); check('upper-case hex signature is accepted', r.status === 202)
env.clickup.webhookSecret = ''; r = await post(created, { signature: 'x' }); check('no secret configured -> 503, never accepts unsigned requests', r.status === 503 && calls.length === 0); env.clickup.webhookSecret = SECRET
env.clickup.githubToken = ''; r = await post(created); check('no GitHub token configured -> 503', r.status === 503); env.clickup.githubToken = GH_TOKEN

// 3. filtering (verified requests that are not for us answer 200 and dispatch nothing)
r = await post({ event: 'taskDeleted', task_id: 'abc123' }); check('other events are ignored (200, no calls)', r.status === 200 && r.body.ignored === 'event' && calls.length === 0)
clickupTask = task({ tags: [{ name: 'bug' }] }); r = await post(created); check('task without the ai-ui tag -> ignored', r.status === 200 && /tag/.test(r.body.ignored) && dispatches().length === 0)
clickupTask = task({ tags: [] }); r = await post(created); check('task with no tags -> ignored', r.status === 200 && dispatches().length === 0)
clickupTask = task({ list: { id: '999' } }); r = await post(created); check('task in another list -> ignored', r.status === 200 && r.body.ignored === 'different list' && dispatches().length === 0)
clickupTask = task({ status: { type: 'closed' } }); r = await post(created); check('closed task -> ignored', r.status === 200 && dispatches().length === 0)
clickupTask = task({ name: '', markdown_description: '' }); r = await post(created); check('task with no text -> ignored', r.status === 200 && dispatches().length === 0)
clickupTask = 404; r = await post(created); check('task not found in ClickUp -> ignored (200)', r.status === 200 && dispatches().length === 0)

// 4. failures ClickUp should retry
clickupTask = 500; r = await post(created); check('ClickUp API error -> 502 (so ClickUp retries), nothing dispatched', r.status === 502 && dispatches().length === 0)
clickupTask = task(); githubStatus = 401; r = await post(created); check('GitHub rejects the token -> 502', r.status === 502)
check('no token or secret in any response body', ![GH_TOKEN, CU_TOKEN, SECRET].some((s) => r.text.includes(s)))
githubStatus = 204

// 5. input hygiene
for (const bad of ['../../etc/passwd', 'a b', 'x'.repeat(60), '']) { r = await post({ event: 'taskCreated', task_id: bad }); check(`unsafe task_id ${JSON.stringify(bad.slice(0, 12))} -> 400, no outbound call`, r.status === 400 && calls.length === 0) }
r = await post({ event: 'taskCreated' }); check('missing task_id -> 400', r.status === 400)
r = await post('not json'); check('signed but not JSON -> 400', r.status === 400)
clickupTask = task({ name: 'T'.repeat(500), markdown_description: 'D'.repeat(9000) }); await post(created)
const big = JSON.parse(dispatches()[0].init.body).client_payload
check('title capped at 200 chars and detail at 4000', big.task_title.length === 200 && big.more_detail.length === 4000)
r = await post('x'.repeat(300_000), { signature: 'x' }); check('body over 256 KB -> rejected (413), nothing called', r.status === 413 && calls.length === 0, String(r.status))
const get = await fetch(base); check('GET is not allowed on the webhook', get.status === 404 || get.status === 405)

// 6. logs
const everything = logs.join('\n')
check('logs never contain a token or the secret', ![GH_TOKEN, CU_TOKEN, SECRET].some((s) => everything.includes(s)))
check('logs say what happened (event, task id, outcome)', /taskCreated abc123: dispatched/.test(everything) && /ignored/.test(everything))

// 7. Vercel entry (default export): the webhook must not depend on the database, normal routes still do
const { default: vercelHandler } = await import('../src/app.js')
const http = await import('node:http')
// Vercel gives handlers Express-style res.status()/json(); plain Node does not, so add the two the handler's 503 path uses.
const vs = http.createServer((req, res) => {
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (obj) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(obj)) }
  return vercelHandler(req, res)
}).listen(0, '127.0.0.1')
await new Promise((r) => vs.once('listening', r))
const vbase = `http://127.0.0.1:${vs.address().port}`
const rawIgnored = JSON.stringify({ event: 'taskDeleted', task_id: 'abc123' })
const wv = await fetch(`${vbase}/api/webhooks/clickup`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Signature': sign(rawIgnored) }, body: rawIgnored })
const hv = await fetch(`${vbase}/api/health`)
check('Vercel handler: webhook answers even when the database is unreachable', wv.status === 200, String(wv.status))
check('Vercel handler: other routes still return 503 while the database is down', hv.status === 503, String(hv.status))
vs.close()

server.close()
globalThis.fetch = realFetch
const failed = results.filter((x) => !x).length
console.log(failed ? `\n${failed} FAILED` : '\nAll webhook checks passed')
process.exit(failed ? 1 : 0)
