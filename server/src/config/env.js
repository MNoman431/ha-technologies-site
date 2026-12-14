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
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: int(process.env.SMTP_PORT, 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'HA Technologies <no-reply@hatechnologies.net>',
  },
}
