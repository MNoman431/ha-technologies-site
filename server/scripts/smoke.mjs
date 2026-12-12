// End-to-end smoke test of the auth API against a real PostgreSQL engine (PGlite, in memory — no Neon needed).
// Run: npm run test:smoke
import { PGlite } from '@electric-sql/pglite'

process.env.NODE_ENV = 'development'
process.env.CLIENT_URL = 'http://localhost:5173'
process.env.DISABLE_RATE_LIMIT = '1'
delete process.env.SMTP_HOST

const { setQueryRunner, query } = await import('../src/db/index.js')
const pglite = new PGlite()
// Same contract as pg's pool.query: multi-statement SQL without params uses exec (like the simple-query protocol).
setQueryRunner(async (text, params) => {
  if (!params || params.length === 0) {
    const results = await pglite.exec(text)
    return { rows: results.at(-1)?.rows ?? [] }
  }
  return pglite.query(text, params)
})

const { initDatabase } = await import('../src/db/init.js')
const { migrate } = await import('../src/db/migrate.js')
await initDatabase()

const { createApp } = await import('../src/app.js')
const server = createApp().listen(0)
const base = `http://localhost:${server.address().port}/api`

let failed = 0
const check = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + extra}`); if (!cond) failed++ }
const call = async (method, url, body, headers = {}) => {
  const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) })
  return { status: res.status, headers: res.headers, json: await res.json().catch(() => null) }
}
const row = async (email) => (await query('SELECT * FROM users WHERE email = $1', [email])).rows[0]

// ---- schema ----
check('migrations are idempotent (second run applies nothing)', (await migrate()).length === 0)
const idx = (await query(`SELECT indexname FROM pg_indexes WHERE tablename = 'users'`)).rows.map((r) => r.indexname)
check('unique email index exists', idx.includes('users_email_key'), idx.join())

const user = { name: 'Test User', email: 'Test.User@Example.com', password: 'Passw0rd!x' }
let r = await call('GET', '/health'); check('health 200 with db up', r.status === 200 && r.json.db === 'up', JSON.stringify(r.json))
r = await call('POST', '/auth/signup', { name: 'A', email: 'nope', password: 'short' }); check('signup validation 422 with fields', r.status === 422 && r.json.fields?.name && r.json.fields?.email && r.json.fields?.password)
r = await call('POST', '/auth/signup', { ...user, password: 'allletters' }); check('signup rejects password without a number', r.status === 422)
r = await call('POST', '/auth/signup', user); check('signup 201 + token + normalised email', r.status === 201 && r.json.token && r.json.user.email === 'test.user@example.com', JSON.stringify(r.json))
check('signup response leaks no hash', !JSON.stringify(r.json).includes('passwordHash') && !JSON.stringify(r.json).includes('$2'))
const dbRow = await row('test.user@example.com')
check('user persisted in PostgreSQL with a bcrypt hash', dbRow && /^\$2[aby]\$12\$/.test(dbRow.password_hash) && dbRow.password_hash !== user.password)
check('id is a uuid, timestamps set', /^[0-9a-f-]{36}$/.test(dbRow.id) && dbRow.created_at && dbRow.token_version === 0)
const token1 = r.json.token
r = await call('POST', '/auth/signup', { ...user, email: 'TEST.USER@example.com' }); check('duplicate email (any case) -> 409 via unique constraint', r.status === 409 && r.json.fields?.email, JSON.stringify(r.json))

// concurrency: five identical signups at once -> exactly one wins
const race = await Promise.all(Array.from({ length: 5 }, () => call('POST', '/auth/signup', { name: 'Racer', email: 'race@example.com', password: 'Passw0rd!x' })))
const wins = race.filter((x) => x.status === 201).length, dups = race.filter((x) => x.status === 409).length
check('5 concurrent signups: exactly 1 created, 4 conflicts', wins === 1 && dups === 4, race.map((x) => x.status).join())
check('only one race row in table', (await query(`SELECT count(*)::int AS n FROM users WHERE email = 'race@example.com'`)).rows[0].n === 1)

r = await call('POST', '/auth/login', { email: user.email, password: 'wrong-pass1' }); const badMsg = r.json?.message; check('login wrong password 401', r.status === 401)
r = await call('POST', '/auth/login', { email: 'ghost@example.com', password: 'whatever1' }); check('login unknown email 401, same message', r.status === 401 && r.json.message === badMsg)
r = await call('POST', '/auth/login', { email: "x'; DROP TABLE users;--@example.com", password: 'whatever1' }); check('SQL-injection style email is inert', [401, 422].includes(r.status))
check('users table still intact after injection attempt', (await query('SELECT count(*)::int AS n FROM users')).rows[0].n === 2)
r = await call('POST', '/auth/login', { email: user.email }); check('login missing password 422', r.status === 422)
r = await call('POST', '/auth/login', { email: ' TEST.user@example.com ', password: user.password }); check('login 200 (email case/space-insensitive)', r.status === 200 && r.json.token)
const token2 = r.json.token

r = await call('GET', '/auth/me'); check('me without token 401', r.status === 401)
r = await call('GET', '/auth/me', undefined, { Authorization: 'Bearer garbage' }); check('me with bad token 401', r.status === 401)
r = await call('GET', '/auth/me', undefined, { Authorization: `Bearer ${token2}` }); check('me with token 200 (read from PostgreSQL)', r.status === 200 && r.json.user.name === 'Test User' && typeof r.json.user.createdAt === 'string')

r = await call('POST', '/auth/forgot-password', { email: 'ghost@example.com' }); const ghostMsg = r.json.message
check('forgot unknown email: generic 200, no dev link', r.status === 200 && !r.json.devResetLink)
r = await call('POST', '/auth/forgot-password', { email: user.email }); check('forgot known email: same message + devResetLink', r.status === 200 && r.json.message === ghostMsg && /reset-password\?token=/.test(r.json.devResetLink ?? ''))
const resetToken = new URL(r.json.devResetLink).searchParams.get('token')
const afterForgot = await row('test.user@example.com')
check('reset token stored hashed with a future expiry', afterForgot.reset_token_hash && afterForgot.reset_token_hash !== resetToken && new Date(afterForgot.reset_token_expires) > new Date())

r = await call('POST', '/auth/reset-password', { token: 'not-a-real-token', password: 'NewPassw0rd' }); check('reset with bad token 400', r.status === 400)
r = await call('POST', '/auth/reset-password', { token: resetToken, password: 'weak' }); check('reset with weak password 422 (token not consumed)', r.status === 422 && (await row('test.user@example.com')).reset_token_hash)
const [a, b] = await Promise.all([1, 2].map(() => call('POST', '/auth/reset-password', { token: resetToken, password: 'NewPassw0rd' })))
check('two simultaneous redemptions: exactly one succeeds', [a.status, b.status].sort().join() === '200,400', `${a.status},${b.status}`)
const token3 = (a.status === 200 ? a : b).json.token
const afterReset = await row('test.user@example.com')
check('reset cleared token, bumped token_version, changed hash', afterReset.reset_token_hash === null && afterReset.reset_token_expires === null && afterReset.token_version === 1 && afterReset.password_hash !== dbRow.password_hash)
r = await call('POST', '/auth/reset-password', { token: resetToken, password: 'AnotherPass1' }); check('reset token is single-use', r.status === 400)
r = await call('GET', '/auth/me', undefined, { Authorization: `Bearer ${token1}` }); check('old JWT revoked after reset', r.status === 401)
r = await call('GET', '/auth/me', undefined, { Authorization: `Bearer ${token3}` }); check('new JWT works', r.status === 200)
r = await call('POST', '/auth/login', { email: user.email, password: user.password }); check('old password no longer works', r.status === 401)
r = await call('POST', '/auth/login', { email: user.email, password: 'NewPassw0rd' }); check('new password works', r.status === 200)

// expiry
const tok2 = (await call('POST', '/auth/forgot-password', { email: user.email })).json.devResetLink.split('token=')[1]
await query(`UPDATE users SET reset_token_expires = now() - interval '1 second' WHERE email = $1`, ['test.user@example.com'])
r = await call('POST', '/auth/reset-password', { token: tok2, password: 'ExpiredTry1' }); check('expired reset token rejected', r.status === 400)
// a newer link supersedes an older one
const l1 = (await call('POST', '/auth/forgot-password', { email: user.email })).json.devResetLink.split('token=')[1]
const l2 = (await call('POST', '/auth/forgot-password', { email: user.email })).json.devResetLink.split('token=')[1]
r = await call('POST', '/auth/reset-password', { token: l1, password: 'OlderLink1x' }); check('older reset link stops working once a newer one is issued', r.status === 400)
r = await call('POST', '/auth/reset-password', { token: l2, password: 'NewestLink1x' }); check('newest reset link works', r.status === 200)

r = await call('POST', '/auth/login', '{bad json', {}); check('malformed JSON -> 400 JSON error', r.status === 400 && r.json?.ok === false)
r = await call('GET', '/nope'); check('unknown route -> JSON 404', r.status === 404 && r.json?.ok === false)
const pre = await fetch(`${base}/auth/login`, { method: 'OPTIONS', headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'POST' } })
check('CORS allows the client origin', pre.headers.get('access-control-allow-origin') === 'http://localhost:5173')
const evil = await fetch(`${base}/health`, { headers: { Origin: 'http://evil.example' } })
check('CORS does not echo other origins', evil.headers.get('access-control-allow-origin') === null)
check('helmet headers present', !!evil.headers.get('x-content-type-options') && !evil.headers.get('x-powered-by'))

// database outage -> clean 503, not a stack trace
setQueryRunner(async () => { throw Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), { code: 'ECONNREFUSED' }) })
r = await call('POST', '/auth/login', { email: user.email, password: 'NewPassw0rd' }); check('database down -> 503 with friendly message', r.status === 503 && /temporarily unavailable/.test(r.json?.message) && !JSON.stringify(r.json).includes('ECONNREFUSED'), JSON.stringify(r.json))
r = await call('GET', '/health'); check('health reports db down (503)', r.status === 503 && r.json.db === 'down')
setQueryRunner(async (text, params) => (!params || !params.length ? { rows: (await pglite.exec(text)).at(-1)?.rows ?? [] } : pglite.query(text, params)))

// rate limiting still engages when not disabled
delete process.env.DISABLE_RATE_LIMIT
let limited = 0
for (let i = 0; i < 12; i++) { r = await call('POST', '/auth/forgot-password', { email: 'spam@example.com' }); if (r.status === 429) limited++ }
check('forgot-password is rate limited (429)', limited > 0 && r.json?.ok === false)

server.close(); await pglite.close()
console.log(failed ? `\n${failed} FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
