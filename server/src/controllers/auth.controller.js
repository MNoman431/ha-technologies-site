import { env } from '../config/env.js'
import { consumeResetToken, createUser, findByEmail, setResetToken, toPublicUser } from '../models/user.model.js'
import { sendPasswordReset } from '../services/mail.service.js'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../services/password.service.js'
import { createResetToken, hashResetToken, signAccessToken } from '../services/token.service.js'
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

const FORGOT_REPLY = { ok: true, message: 'If an account exists for that email, a reset link is on its way.' }

/** POST /api/auth/forgot-password — identical reply whether or not the email exists (no account enumeration). */
export async function forgotPassword(req, res) {
  const email = checkEmail(req.body?.email)
  if (email.error) throw new AppError(422, 'Please enter a valid email address.', { email: email.error })

  const user = await findByEmail(email.value)
  if (!user) return res.json(FORGOT_REPLY)

  const { token, hash, expires } = createResetToken()
  await setResetToken(user.id, hash, expires)

  const link = `${env.clientUrls[0].replace(/\/$/, '')}/reset-password?token=${token}`
  let devLink = null
  try {
    ;({ devLink } = await sendPasswordReset({ to: user.email, name: user.name, link }))
  } catch (err) {
    console.error('[mail] failed to send reset email:', err.message) // still reply generically
  }
  res.json({ ...FORGOT_REPLY, ...(devLink && { devResetLink: devLink }) })
}

/** POST /api/auth/reset-password — single-use, time-limited token; revokes all older sessions. */
export async function resetPassword(req, res) {
  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : ''
  const password = checkNewPassword(req.body?.password)
  if (password.error) throw new AppError(422, password.error, { password: password.error })
  if (!token) throw new AppError(400, 'This reset link is invalid or has expired. Please request a new one.')

  const updated = await consumeResetToken(hashResetToken(token), await hashPassword(password.value))
  if (!updated) throw new AppError(400, 'This reset link is invalid or has expired. Please request a new one.')
  res.json(session(updated)) // log them straight in with a fresh token
}
