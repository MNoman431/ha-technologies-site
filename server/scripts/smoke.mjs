// End-to-end smoke test of the auth API against a real PostgreSQL engine (PGlite, in memory — no Neon needed).
// Run: npm run test:smoke
import { PGlite } from '@electric-sql/pglite'

process.env.NODE_ENV = 'development'
process.env.CLIENT_URL = 'http://localhost:5173'
process.env.DISABLE_RATE_LIMIT = '1'
delete process.env.SMTP_HOST
process.env.OTP_RESEND_SECONDS = '0' // cooldown is tested explicitly below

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

const { env } = await import('../src/config/env.js')
const getOtp = async (email) => (await call('POST', '/auth/forgot-password', { email })).json.devOtp
const verify = (email, otp) => call('POST', '/auth/verify-otp', { email, otp })
const redeem = (token, password) => call('POST', '/auth/reset-password', { token, password })

r = await call('POST', '/auth/forgot-password', { email: 'ghost@example.com' }); const ghostMsg = r.json.message
check('forgot unknown email: generic 200, no code leaked (dev hint explains why)', r.status === 200 && !r.json.devOtp && /No account exists/.test(r.json.devHint ?? ''))
r = await call('POST', '/auth/forgot-password', { email: user.email })
check('forgot known email: same message + 6-digit devOtp (no SMTP, dev only)', r.status === 200 && r.json.message === ghostMsg && /^\d{6}$/.test(r.json.devOtp ?? ''))
const otp = r.json.devOtp
const afterForgot = await row('test.user@example.com')
check('OTP stored only as a hash with a ~10 minute expiry', afterForgot.otp_hash && !afterForgot.otp_hash.includes(otp) && afterForgot.otp_hash.length === 64 && new Date(afterForgot.otp_expires) > new Date() && new Date(afterForgot.otp_expires) - Date.now() <= 10 * 60_000 + 5000)
r = await call('POST', '/auth/forgot-password', { email: 'not-an-email' }); check('forgot with invalid email 422', r.status === 422)

// verify-otp: validation, wrong code, unknown email
r = await verify(user.email, '12ab'); check('verify with malformed code 422', r.status === 422)
const wrong = otp === '000000' ? '111111' : '000000'
r = await verify(user.email, wrong); check('wrong code 400 (generic message)', r.status === 400 && /incorrect or has expired/.test(r.json.message))
r = await verify('ghost@example.com', otp); check('code for unknown email 400 (same message)', r.status === 400 && /incorrect or has expired/.test(r.json.message))
check('wrong guess counted', (await row('test.user@example.com')).otp_attempts === 1)

// correct code -> reset token, single use, atomic
const [v1, v2] = await Promise.all([verify(user.email, otp), verify(user.email, otp)])
check('two simultaneous correct submissions: exactly one gets a reset token', [v1.status, v2.status].sort().join() === '200,400', `${v1.status},${v2.status}`)
const resetToken = (v1.status === 200 ? v1 : v2).json.resetToken
const afterVerify = await row('test.user@example.com')
check('OTP cleared; reset token stored hashed', afterVerify.otp_hash === null && afterVerify.reset_token_hash && afterVerify.reset_token_hash !== resetToken)
r = await verify(user.email, otp); check('used code cannot be reused', r.status === 400)

r = await redeem('not-a-real-token', 'NewPassw0rd'); check('reset with bad token 400', r.status === 400)
r = await redeem(resetToken, 'weak'); check('reset with weak password 422 (token not consumed)', r.status === 422 && (await row('test.user@example.com')).reset_token_hash)
r = await redeem(resetToken, 'NewPassw0rd'); const token3 = r.json.token
check('reset with token + valid password 200 + fresh session', r.status === 200 && !!token3)
const afterReset = await row('test.user@example.com')
check('reset cleared token & otp, bumped token_version, changed hash', afterReset.reset_token_hash === null && afterReset.otp_hash === null && afterReset.token_version === 1 && afterReset.password_hash !== dbRow.password_hash)
r = await redeem(resetToken, 'AnotherPass1'); check('reset token is single-use', r.status === 400)
r = await call('GET', '/auth/me', undefined, { Authorization: `Bearer ${token1}` }); check('old JWT revoked after reset', r.status === 401)
r = await call('GET', '/auth/me', undefined, { Authorization: `Bearer ${token3}` }); check('new JWT works', r.status === 200)
r = await call('POST', '/auth/login', { email: user.email, password: user.password }); check('old password no longer works', r.status === 401)
r = await call('POST', '/auth/login', { email: user.email, password: 'NewPassw0rd' }); check('new password works', r.status === 200)

// brute force: 5 wrong tries kill the code, even the right one afterwards
let o2 = await getOtp(user.email)
const bad = o2 === '000000' ? '111111' : '000000'
for (let i = 0; i < env.otpMaxAttempts; i++) r = await verify(user.email, bad)
check('5th wrong guess invalidates the code', (await row('test.user@example.com')).otp_hash === null)
r = await verify(user.email, o2); check('correct code after lock-out is rejected', r.status === 400)
// parallel guessing cannot exceed the attempt limit
o2 = await getOtp(user.email)
const burst = await Promise.all(Array.from({ length: 12 }, () => verify(user.email, bad)))
check('12 parallel wrong guesses: the code still dies after 5 attempts', burst.every((x) => x.status === 400) && (await row('test.user@example.com')).otp_hash === null)
// expiry
o2 = await getOtp(user.email)
await query(`UPDATE users SET otp_expires = now() - interval '1 second' WHERE email = $1`, ['test.user@example.com'])
r = await verify(user.email, o2); check('expired code rejected', r.status === 400)
// a newer code supersedes an older one
const c1 = await getOtp(user.email), c2 = await getOtp(user.email)
if (c1 !== c2) { r = await verify(user.email, c1); check('older code stops working once a newer one is issued', r.status === 400) }
r = await verify(user.email, c2); check('newest code works', r.status === 200 && !!r.json.resetToken)
// expired reset token
await query(`UPDATE users SET reset_token_expires = now() - interval '1 second' WHERE email = $1`, ['test.user@example.com'])
r = await redeem(r.json.resetToken, 'ExpiredTry1x'); check('expired reset token rejected', r.status === 400)
// resend cooldown
await query(`UPDATE users SET otp_sent_at = NULL WHERE email = $1`, ['test.user@example.com'])
env.otpResendSeconds = 60
const first = await getOtp(user.email); const second = await getOtp(user.email)
check('resend within the cooldown does not issue a second code (same generic reply)', !!first && second === undefined)
r = await call('POST', '/auth/forgot-password', { email: user.email }); check('cooldown reply explains itself in dev', /already emailed/.test(r.json.devHint ?? ''))
env.otpResendSeconds = 0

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
