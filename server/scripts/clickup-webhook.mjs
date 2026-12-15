#!/usr/bin/env node
/**
 * Registers (or lists / deletes) the ClickUp webhook that feeds POST /api/webhooks/clickup.
 *
 *   npm run webhook:clickup -- register https://<your-backend>.vercel.app/api/webhooks/clickup
 *   npm run webhook:clickup -- register <url> --events taskCreated,taskTagUpdated,taskUpdated
 *   npm run webhook:clickup -- list
 *   npm run webhook:clickup -- delete <webhook_id>
 *
 * Needs CLICKUP_API_TOKEN (in server/.env or the shell). Optional: CLICKUP_LIST_ID (limits the webhook to that list),
 * CLICKUP_TEAM_ID (the workspace id; found automatically when you only have one).
 *
 * ClickUp shows the webhook's signing secret ONLY in the response to "register". It is printed once, to this terminal:
 * copy it straight into the CLICKUP_WEBHOOK_SECRET environment variable of the backend, and do not paste it anywhere else.
 */
const token = process.env.CLICKUP_API_TOKEN || ''
const [cmd, arg] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const flag = (name) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : undefined }
const DEFAULT_EVENTS = ['taskCreated', 'taskTagUpdated']
const ALLOWED_EVENTS = new Set(['taskCreated', 'taskTagUpdated', 'taskUpdated'])

const die = (msg) => { console.error(`\n${msg}\n`); process.exit(1) }
if (!token) die('CLICKUP_API_TOKEN is not set. Put it in server/.env (ClickUp: Settings, Apps, API Token) and run again.')
if (!['register', 'list', 'delete'].includes(cmd)) die('Usage: npm run webhook:clickup -- register <https-url> | list | delete <webhook_id>')

async function api(method, endpoint, body) {
  const res = await fetch(`https://api.clickup.com/api/v2${endpoint}`, {
    method,
    headers: { Authorization: token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) die(`ClickUp ${method} ${endpoint} answered ${res.status}${data?.err ? `: ${data.err}` : ''}${res.status === 401 ? ' (check CLICKUP_API_TOKEN)' : ''}`)
  return data
}

async function teamId() {
  if (process.env.CLICKUP_TEAM_ID) return process.env.CLICKUP_TEAM_ID
  const { teams = [] } = await api('GET', '/team')
  if (teams.length === 1) return teams[0].id
  die(`You have ${teams.length} workspaces. Set CLICKUP_TEAM_ID to one of:\n${teams.map((t) => `  ${t.id}  ${t.name}`).join('\n')}`)
}

const team = await teamId()

if (cmd === 'list') {
  const { webhooks = [] } = await api('GET', `/team/${team}/webhook`)
  if (!webhooks.length) console.log('No webhooks registered in this workspace.')
  for (const w of webhooks) console.log(`${w.id}  ${w.endpoint}\n   events: ${(w.events ?? []).join(', ')}  list: ${w.list_id ?? 'any'}  health: ${w.health?.status ?? 'unknown'}`)
}

if (cmd === 'delete') {
  if (!arg) die('Give the webhook id: npm run webhook:clickup -- delete <webhook_id> (see "list")')
  await api('DELETE', `/webhook/${encodeURIComponent(arg)}`)
  console.log(`Deleted webhook ${arg}.`)
}

if (cmd === 'register') {
  let url
  try { url = new URL(arg) } catch { die('Give the full endpoint URL, e.g. https://<your-backend>.vercel.app/api/webhooks/clickup') }
  if (url.protocol !== 'https:' || url.pathname !== '/api/webhooks/clickup') die('The endpoint must be https and end with /api/webhooks/clickup')
  const events = (flag('events') ?? DEFAULT_EVENTS.join(',')).split(',').map((e) => e.trim()).filter(Boolean)
  const bad = events.filter((e) => !ALLOWED_EVENTS.has(e))
  if (!events.length || bad.length) die(`Unsupported event(s): ${bad.join(', ') || '(none)'}. Allowed: ${[...ALLOWED_EVENTS].join(', ')}`)

  const { webhooks = [] } = await api('GET', `/team/${team}/webhook`)
  const same = webhooks.find((w) => w.endpoint === url.href)
  if (same) die(`A webhook for this URL already exists (id ${same.id}, health: ${same.health?.status ?? 'unknown'}).\nClickUp cannot show its secret again. To rotate it: npm run webhook:clickup -- delete ${same.id}   then register again.`)

  const body = { endpoint: url.href, events, ...(process.env.CLICKUP_LIST_ID ? { list_id: Number(process.env.CLICKUP_LIST_ID) } : {}) }
  const { id, webhook } = await api('POST', `/team/${team}/webhook`, body)
  console.log(`Registered webhook ${id ?? webhook?.id}`)
  console.log(`  endpoint: ${url.href}\n  events:   ${events.join(', ')}\n  list:     ${process.env.CLICKUP_LIST_ID || 'whole workspace'}`)
  if (webhook?.secret) {
    console.log(`\nSigning secret (shown only now). Set it as CLICKUP_WEBHOOK_SECRET on the backend, then clear this terminal:\n\n  ${webhook.secret}\n`)
  } else {
    console.log('\nClickUp did not return a secret. Delete the webhook and register again.')
  }
}
