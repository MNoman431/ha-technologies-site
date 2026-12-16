import { rateLimit } from 'express-rate-limit'
import { env } from '../config/env.js'

const limiter = (windowMinutes, limit, message) =>
  rateLimit({
    windowMs: windowMinutes * 60_000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    // Test hook only: never honoured in production.
    skip: () => !env.isProd && process.env.DISABLE_RATE_LIMIT === '1',
    message: { ok: false, message },
  })

/** Login / signup: slows password guessing and account spam. */
export const authLimiter = limiter(15, 20, 'Too many attempts. Please wait a few minutes and try again.')
/** Forgot / reset: stops the endpoint being used to spam an inbox. */
export const resetLimiter = limiter(15, 8, 'Too many reset requests. Please wait a few minutes and try again.')
/** Code verification: per-account attempts are capped in the database; this slows one IP spraying many accounts. */
export const verifyLimiter = limiter(15, 20, 'Too many attempts. Please wait a few minutes and try again.')
/** Public chat: generous for real visitors, tight enough to protect the LLM budget. */
export const chatLimiter = limiter(1, 15, 'You’re sending messages very quickly. Please wait a moment and try again.')
/** Consultation wizard: a real visitor sends one or two; this stops one IP filling the table and our inboxes. */
export const inquiryLimiter = limiter(15, 6, 'You’ve sent several requests in a short time. Please wait a few minutes and try again, or call us.')
/** ClickUp webhook: a burst of task edits is normal, a flood is not (the signature check also rejects strangers cheaply). */
export const webhookLimiter = limiter(1, 60, 'Too many webhook calls.')
