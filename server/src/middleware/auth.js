import { findById } from '../models/user.model.js'
import { verifyAccessToken } from '../services/token.service.js'
import { AppError } from '../utils/AppError.js'

/** Requires `Authorization: Bearer <jwt>`; attaches req.user. Rejects revoked (old tokenVersion) tokens. */
export async function requireAuth(req, _res, next) {
  const header = req.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) throw new AppError(401, 'Please log in to continue.')

  let payload
  try {
    payload = verifyAccessToken(token)
  } catch {
    throw new AppError(401, 'Your session has expired. Please log in again.')
  }

  const user = await findById(payload.sub)
  if (!user || user.tokenVersion !== payload.ver) throw new AppError(401, 'Your session is no longer valid. Please log in again.')
  if (!user.emailVerifiedAt) throw new AppError(403, 'Please verify your email address to continue.', undefined, 'EMAIL_NOT_VERIFIED')
  req.user = user
  next()
}
