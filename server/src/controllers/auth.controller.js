import { env } from '../config/env.js'
import {
  bumpOtpAttempt, bumpVerifyAttempt, clearOtp, clearVerifyOtp, consumeResetToken, createUser, exchangeOtpForResetToken, findByEmail,
  markVerified, reclaimUnverified, setOtp, setVerifyOtp, toPublicUser,
} from '../models/user.model.js'
import { sendPasswordOtp, sendVerificationOtp } from '../services/mail.service.js'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../services/password.service.js'
import { createOtp, createResetToken, hashOtp, hashResetToken, safeEqual, signAccessToken } from '../services/token.service.js'
import { AppError } from '../utils/AppError.js'
import { checkEmail, checkName, checkNewPassword, collect } from '../utils/validators.js'

const session = (user) => ({ ok: true, token: signAccessToken(user), user: toPublicUser(user) })

const maskEmail = (e) => e.replace(/^(.{2}).*(@.*)$/, '$1***$2')
const BAD_VERIFY = 'That code is incorrect or has expired. Check it or request a new one.'
const verifyKey = (user) => `verify:${user.id}` // domain-separates sign-up codes from password-reset codes in the HMAC

/**
 * Generates, stores and emails a sign-up verification code, honouring the resend cooldown.
 * Resolves { status: 'sent', devOtp } | { status: 'throttled', sentAgo } | { status: 'failed' } (SMTP down: nothing was sent).
 */
async function sendVerificationCode(user) {
  const sentAgo = user.verifySentAt ? Date.now() - new Date(user.verifySentAt).getTime() : Infinity
  if (sentAgo < env.otpResendSeconds * 1000) return { status: 'throttled', sentAgo }

  const { otp, expires } = createOtp()
  await setVerifyOtp(user.id, hashOtp(verifyKey(user), otp), expires)
  let delivery
  try {
    delivery = await sendVerificationOtp({ to: user.email, name: user.name, otp })
  } catch (err) {
    console.error(`[mail] failed to send verification code to ${maskEmail(user.email)}: ${err.message}`)
  }
  if (!delivery || (!delivery.delivered && !delivery.devOtp)) {
    await clearVerifyOtp(user.id) // nothing reached them: drop the code and the cooldown so they can retry at once
    return { status: 'failed' }
  }
  console.log(`[mail] verification code emailed to ${maskEmail(user.email)}`)
  return { status: 'sent', devOtp: delivery.devOtp }
}

const throttledHint = (sent) => `A code was already emailed ${Math.round(sent.sentAgo / 1000)}s ago and is still valid. Check your inbox and spam folder, or request another shortly.`

/**
 * POST /api/auth/signup — creates an UNVERIFIED account and emails a 6-digit code. No session is issued;
 * the account only becomes usable once /verify-email succeeds.
 */
export async function signup(req, res) {
  const { values, errors, ok } = collect({
    name: checkName(req.body?.name),
    email: checkEmail(req.body?.email),
    password: checkNewPassword(req.body?.password),
  })
  if (!ok) throw new AppError(422, 'Please fix the highlighted fields.', errors)

  const taken = new AppError(409, 'An account with this email already exists.', { email: 'An account with this email already exists.' })
  const existing = await findByEmail(values.email)
  if (existing?.emailVerifiedAt) throw taken

  const passwordHash = await hashPassword(values.password)
  let user
  if (existing) {
    // Registered before but never verified (typo, abandoned sign-up): let the real owner claim it with a new password.
    user = await reclaimUnverified(existing.id, values.name, passwordHash)
    if (!user) throw taken // verified in the meantime
  } else {
    try {
      user = await createUser({ name: values.name, email: values.email, passwordHash })
    } catch (err) {
      if (err.code !== 'DUPLICATE_EMAIL') throw err
      // Lost a race with another sign-up for the same address: if that one is still unverified, claim it like any re-signup.
      const winner = await findByEmail(values.email)
      user = winner && !winner.emailVerifiedAt ? await reclaimUnverified(winner.id, values.name, passwordHash) : null
      if (!user) throw taken
    }
  }

  const sent = await sendVerificationCode(user)
  res.status(201).json({
    ok: true,
    verificationRequired: true,
    email: user.email,
    emailSent: sent.status !== 'failed',
    message: sent.status === 'failed'
      ? 'Your account was created, but we couldn’t send the verification email. Use “Resend code” in a moment.'
      : `We’ve emailed a 6-digit code to ${user.email}. Enter it to activate your account.`,
    ...(sent.devOtp && { devOtp: sent.devOtp }),
    ...(!env.isProd && sent.status === 'throttled' && { devHint: throttledHint(sent) }),
  })
}

/** POST /api/auth/verify-email { email, otp } — a correct code marks the email verified. 5 wrong tries (or 10 minutes) kill the code. */
export async function verifyEmail(req, res) {
  const email = checkEmail(req.body?.email)
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.replace(/\s/g, '') : ''
  if (email.error || !/^\d{6}$/.test(otp)) throw new AppError(422, 'Enter the 6-digit code from your email.', { otp: 'Enter the 6-digit code from your email.' })

  const attempt = await bumpVerifyAttempt(email.value, env.otpMaxAttempts)
  if (!attempt) throw new AppError(400, BAD_VERIFY)

  if (!safeEqual(attempt.otpHash, hashOtp(verifyKey(attempt), otp))) {
    if (attempt.attempts >= env.otpMaxAttempts) await clearVerifyOtp(attempt.id) // out of tries: a new code is needed
    throw new AppError(400, BAD_VERIFY)
  }
  const user = await markVerified(attempt.id, attempt.otpHash)
  if (!user) throw new AppError(400, BAD_VERIFY) // lost a race with another correct request
  res.json({ ok: true, verified: true, email: user.email })
}

const RESEND_REPLY = { ok: true, message: 'If that account is waiting for verification, a new 6-digit code is on its way.' }

/** POST /api/auth/resend-verification { email } — same reply whether or not the account exists or needs verifying. */
export async function resendVerification(req, res) {
  const email = checkEmail(req.body?.email)
  if (email.error) throw new AppError(422, 'Please enter a valid email address.', { email: email.error })

  const user = await findByEmail(email.value)
  if (!user || user.emailVerifiedAt) {
    if (!env.isProd) console.log(`[auth] resend-verification: nothing to verify for ${maskEmail(email.value)}`)
    return res.json(env.isProd ? RESEND_REPLY : { ...RESEND_REPLY, devHint: 'No unverified account exists for this email, so no code was sent.' })
  }
  const sent = await sendVerificationCode(user)
  if (sent.status === 'failed') throw new AppError(503, 'We couldn’t send the email right now. Please try again in a minute.')
  res.json({
    ...RESEND_REPLY,
    ...(sent.devOtp && { devOtp: sent.devOtp }),
    ...(!env.isProd && sent.status === 'throttled' && { devHint: throttledHint(sent) }),
  })
}

/** POST /api/auth/login — same message for unknown email and wrong password. */
export async function login(req, res) {
  const email = checkEmail(req.body?.email)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (email.error || !password) throw new AppError(422, 'Enter your email and password.', {
    ...(email.error && { email: email.error }),
    ...(!password && { password: 'Enter your password.' }),
  })

  const user = await findByEmail(email.value)
  const valid = await verifyPassword(password, user ? user.passwordHash : DUMMY_HASH)
  if (!user || !valid) throw new AppError(401, 'Incorrect email or password.')
  // Only revealed after the password is right, so this can't be used to find out which emails are registered.
  if (!user.emailVerifiedAt) throw new AppError(403, 'Please verify your email address to continue.', undefined, 'EMAIL_NOT_VERIFIED')
  res.json(session(user))
}

/** GET /api/auth/me */
export async function me(req, res) {
  res.json({ ok: true, user: toPublicUser(req.user) })
}

const FORGOT_REPLY = { ok: true, message: 'If an account exists for that email, a 6-digit code is on its way.' }
const BAD_CODE = 'That code is incorrect or has expired. Check it or request a new one.'
const BAD_RESET = 'This reset session is invalid or has expired. Please start again.'

// In development the reply explains why no email went out; in production it never differs (no account enumeration).
const withHint = (hint) => (env.isProd ? FORGOT_REPLY : { ...FORGOT_REPLY, devHint: hint })

/** POST /api/auth/forgot-password — emails a 6-digit code. Identical reply whether or not the email exists (no account enumeration). */
export async function forgotPassword(req, res) {
  const email = checkEmail(req.body?.email)
  if (email.error) throw new AppError(422, 'Please enter a valid email address.', { email: email.error })

  const user = await findByEmail(email.value)
  if (!user) {
    if (!env.isProd) console.log(`[auth] forgot-password: no account for ${maskEmail(email.value)}, nothing sent`)
    return res.json(withHint('No account exists for this email, so no code was sent. Sign up first, or use the email you registered with.'))
  }

  // Resend cooldown: a code sent a moment ago is still valid, so quietly don't send another (same reply).
  const sentAgo = user.otpSentAt ? Date.now() - new Date(user.otpSentAt).getTime() : Infinity
  if (sentAgo < env.otpResendSeconds * 1000) {
    const wait = Math.ceil(env.otpResendSeconds - sentAgo / 1000)
    console.log(`[auth] forgot-password: code for ${maskEmail(user.email)} already sent ${Math.round(sentAgo / 1000)}s ago, not resending`)
    return res.json(withHint(`A code was already emailed ${Math.round(sentAgo / 1000)}s ago and is still valid. Check your inbox and spam folder, or request another in ${wait}s.`))
  }

  const { otp, expires } = createOtp()
  await setOtp(user.id, hashOtp(user.id, otp), expires)

  let delivery
  try {
    delivery = await sendPasswordOtp({ to: user.email, name: user.name, otp })
  } catch (err) {
    console.error(`[mail] failed to send reset code to ${maskEmail(user.email)}: ${err.message}`)
  }
  if (!delivery || (!delivery.delivered && !delivery.devOtp)) {
    // Nothing reached the user: don't pretend it did, and don't make them wait out a cooldown for an email that never left.
    await clearOtp(user.id)
    throw new AppError(503, 'We couldn’t send the email right now. Please try again in a minute.')
  }
  console.log(`[mail] reset code emailed to ${maskEmail(user.email)}`)
  res.json({ ...FORGOT_REPLY, ...(delivery.devOtp && { devOtp: delivery.devOtp }) })
}

/** POST /api/auth/verify-otp  { email, otp } → { resetToken }. 5 wrong tries (or 10 minutes) kill the code. */
export async function verifyOtp(req, res) {
  const email = checkEmail(req.body?.email)
  const otp = typeof req.body?.otp === 'string' ? req.body.otp.replace(/\s/g, '') : ''
  if (email.error || !/^\d{6}$/.test(otp)) throw new AppError(422, 'Enter the 6-digit code from your email.', { otp: 'Enter the 6-digit code from your email.' })

  const attempt = await bumpOtpAttempt(email.value, env.otpMaxAttempts)
  if (!attempt) throw new AppError(400, BAD_CODE)

  if (!safeEqual(attempt.otpHash, hashOtp(attempt.id, otp))) {
    if (attempt.attempts >= env.otpMaxAttempts) await clearOtp(attempt.id) // out of tries: a new code is needed
    throw new AppError(400, BAD_CODE)
  }

  const { token, hash, expires } = createResetToken()
  const swapped = await exchangeOtpForResetToken(attempt.id, attempt.otpHash, hash, expires)
  if (!swapped) throw new AppError(400, BAD_CODE) // lost a race with another correct request
  res.json({ ok: true, resetToken: token })
}

/** POST /api/auth/reset-password  { token, password } — token comes from verify-otp; single-use, time-limited; revokes all older sessions. */
export async function resetPassword(req, res) {
  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : ''
  const password = checkNewPassword(req.body?.password)
  if (password.error) throw new AppError(422, password.error, { password: password.error })
  if (!token) throw new AppError(400, BAD_RESET)

  const updated = await consumeResetToken(hashResetToken(token), await hashPassword(password.value))
  if (!updated) throw new AppError(400, BAD_RESET)
  res.json(session(updated)) // log them straight in with a fresh token
}
