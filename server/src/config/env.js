import crypto from 'node:crypto'

// Anything running on Vercel is production, even if NODE_ENV=development was pasted in from a local .env.
const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)

let jwtSecret = process.env.JWT_SECRET
if (!jwtSecret) {
  if (isProd) throw new Error('JWT_SECRET is required when NODE_ENV=production.')
  jwtSecret = crypto.randomBytes(48).toString('hex')
  console.warn('[config] JWT_SECRET not set — using a random one for this run. Sessions end when the server restarts.')
}
if (isProd && jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters in production.')

const list = (v, fallback) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : fallback)
const int = (v, fallback) => (Number.isFinite(Number(v)) && v !== undefined && v !== '' ? Number(v) : fallback)

function embeddingConfig() {
  const geminiKey = process.env.GEMINI_API_KEY || ''
  const openaiKey = process.env.OPENAI_API_KEY || ''
  let provider = (process.env.EMBEDDING_PROVIDER || '').toLowerCase()
  if (provider === 'fake' && isProd) provider = '' // test-only provider, never in production
  if (!provider) provider = geminiKey ? 'gemini' : openaiKey ? 'openai' : ''
  const defaults = { gemini: 'gemini-embedding-001', openai: 'text-embedding-3-small', fake: 'fake-hash-embedding' }
  const table = process.env.KB_TABLE || 'kb_chunks'
  if (!/^[a-z_][a-z0-9_]*$/.test(table)) throw new Error('KB_TABLE must be a plain lowercase identifier.')
  const min = Number.parseFloat(process.env.VECTOR_MIN_SIMILARITY)
  return {
    provider,
    key: provider === 'gemini' ? geminiKey : provider === 'openai' ? openaiKey : '',
    model: process.env.EMBEDDING_MODEL || defaults[provider] || '',
    dimensions: int(process.env.EMBEDDING_DIMENSIONS, 768),
    timeoutMs: int(process.env.EMBEDDING_TIMEOUT_MS, 3000),
    // Indexing only. Gemini's free tier allows ~100 embedded texts per minute, so default to 25 per request and ~90/min.
    batchSize: int(process.env.EMBEDDING_BATCH_SIZE, provider === 'gemini' ? 25 : 64),
    rpm: int(process.env.EMBEDDING_RPM, provider === 'gemini' ? 90 : 0), // 0 = no pacing (paid tiers)
    hybrid: process.env.HYBRID_SEARCH !== 'off', // kill switch
    minSimilarity: Number.isFinite(min) ? min : null, // null = vectors only re-rank; they never decide "answerable" until calibrated
    table,
  }
}

export const env = {
  isProd,
  port: int(process.env.PORT, 5000),
  clientUrls: list(process.env.CLIENT_URL, ['http://localhost:5173']),
  jwtSecret,
  databaseUrl: process.env.DATABASE_URL || '',
  // TLS is on unless the database is local or DATABASE_SSL=false.
  databaseSsl: process.env.DATABASE_SSL !== 'false' && !/@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(process.env.DATABASE_URL || ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  resetTtlMinutes: int(process.env.RESET_TOKEN_TTL_MINUTES, 30),
  otpTtlMinutes: int(process.env.OTP_TTL_MINUTES, 10),
  otpResendSeconds: int(process.env.OTP_RESEND_SECONDS, 60),
  otpMaxAttempts: int(process.env.OTP_MAX_ATTEMPTS, 5),
  chat: {
    // Optional LLM providers. With neither key set the chatbot still answers by quoting the best-matching site content.
    // CHAT_PROVIDER = groq | anthropic forces one; otherwise Groq is tried first (if keyed), then Anthropic.
    provider: (process.env.CHAT_PROVIDER || '').toLowerCase(),
    groqKey: process.env.GROQ_API_KEY || '',
    groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: process.env.CHAT_MODEL || 'claude-haiku-5-5',
    timeoutMs: int(process.env.CHAT_TIMEOUT_MS, 20000),
    maxTokens: int(process.env.CHAT_MAX_TOKENS, 450),
  },
  // Semantic search for the chatbot (pgvector). Optional: with no embedding key, or HYBRID_SEARCH=off, retrieval is BM25 only.
  embedding: embeddingConfig(),
  // ClickUp -> GitHub Actions automation (POST /api/webhooks/clickup). All optional: with any of the first four missing the
  // endpoint answers 503 and does nothing. githubToken is a fine-grained PAT (this repo only, Contents: read & write), NOT Actions' GITHUB_TOKEN.
  clickup: {
    webhookSecret: process.env.CLICKUP_WEBHOOK_SECRET || '',
    apiToken: process.env.CLICKUP_API_TOKEN || '',
    listId: process.env.CLICKUP_LIST_ID || '',
    githubToken: process.env.GITHUB_DISPATCH_TOKEN || '',
    tag: (process.env.CLICKUP_TAG || 'ai-ui').toLowerCase(),
    repo: process.env.GITHUB_REPO || 'MNoman431/ha-technologies-site',
    dispatchEvent: process.env.GITHUB_DISPATCH_EVENT || 'clickup-ui-task',
  },
  // Consultation wizard (POST /api/inquiries). Team notifications go to INQUIRY_NOTIFY_TO (comma-separated); if unset they go to the
  // SMTP login mailbox, and if that is unset too the lead is still saved but no team email is sent.
  inquiry: {
    notifyTo: list(process.env.INQUIRY_NOTIFY_TO, process.env.SMTP_USER ? [process.env.SMTP_USER] : []),
    perEmailPerHour: int(process.env.INQUIRY_MAX_PER_EMAIL_HOUR, 3),
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: int(process.env.SMTP_PORT, 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'HA Technologies <no-reply@hatechnologies.net>',
  },
}
