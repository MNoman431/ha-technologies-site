import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

/** `ver` ties a JWT to user.tokenVersion, so changing the password revokes every older token. */
export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, ver: user.tokenVersion }, env.jwtSecret, { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' })

export const verifyAccessToken = (token) => jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] })

/** Random reset token for the email link; only its SHA-256 hash is stored. */
export function createResetToken() {
  const token = crypto.randomBytes(32).toString('base64url')
  return { token, hash: hashResetToken(token), expires: new Date(Date.now() + env.resetTtlMinutes * 60_000).toISOString() }
}

export const hashResetToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex')
