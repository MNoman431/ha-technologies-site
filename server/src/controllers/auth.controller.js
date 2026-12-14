import { env } from '../config/env.js'
import { bumpOtpAttempt, clearOtp, consumeResetToken, createUser, exchangeOtpForResetToken, findByEmail, setOtp, toPublicUser } from '../models/user.model.js'
import { sendPasswordOtp } from '../services/mail.service.js'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../services/password.service.js'
import { createOtp, createResetToken, hashOtp, hashResetToken, safeEqual, signAccessToken } from '../services/token.service.js'
import { AppError } from '../utils/AppError.js'
import { checkEmail, checkName, checkNewPassword, collect } from '../utils/validators.js'

const session = (user) => ({ ok: true, token: signAccessToken(user), user: toPublicUser(user) })

/** POST /api/auth/signup */
export async function signup(req, res) {
  const { values, errors, ok } = collect({
    name: checkName(req.body?.name),
    email: checkEmail(req.body?.email),
    password: checkNewPassword(req.body?.password),
  })
  if (!ok) throw new AppError(422, 'Please fix the highlighted fields.', errors)

  let user
  try {
    user = await createUser({ name: values.name, email: values.email, passwordHash: await hashPassword(values.password) })
  } catch (err) {
    if (err.code === 'DUPLICATE_EMAIL') throw new AppError(409, 'An account with this email already exists.', { email: 'An account with this email already exists.' })
    throw err
  }
  res.status(201).json(session(user))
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
  res.json(session(user))
}

/** GET /api/auth/me */
export async function me(req, res) {
  res.json({ ok: true, user: toPublicUser(req.user) })
}

const FORGOT_REPLY = { ok: true, message: 'If an account exists for that email, a 6-digit code is on its way.' }
const BAD_CODE = 'That code is incorrect or has expired. Check it or request a new one.'
const BAD_RESET = 'This reset session is invalid or has expired. Please start again.'

const maskEmail = (e) => e.replace(/^(.{2}).*(@.*)$/, '$1***$2')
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
