// User repository backed by PostgreSQL (Neon). Controllers only use these functions, so they never see SQL.
// Rows are returned camelCased with the same shape the old JSON store had.
import { query } from '../db/index.js'

const COLUMNS = `
  id, name, email,
  password_hash AS "passwordHash",
  token_version AS "tokenVersion",
  reset_token_hash AS "resetTokenHash",
  reset_token_expires AS "resetTokenExpires",
  otp_sent_at AS "otpSentAt",
  created_at AS "createdAt",
  updated_at AS "updatedAt"`

const one = (result) => result.rows[0] ?? null

export async function findByEmail(email) {
  return one(await query(`SELECT ${COLUMNS} FROM users WHERE email = $1`, [email]))
}

export async function findById(id) {
  // A malformed id can't match a uuid column; treat it as "not found" instead of a 500.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id))) return null
  return one(await query(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]))
}

/** Throws code 'DUPLICATE_EMAIL' when the unique index rejects the address (SQLSTATE 23505). */
export async function createUser({ name, email, passwordHash }) {
  try {
    return one(await query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
      [name, email, passwordHash],
    ))
  } catch (err) {
    if (err.code === '23505') throw Object.assign(new Error('Duplicate email'), { code: 'DUPLICATE_EMAIL' })
    throw err
  }
}

/** Stores a new reset token hash (replacing any earlier one, so only the newest link works). */
export async function setResetToken(id, hash, expires) {
  await query(
    `UPDATE users SET reset_token_hash = $2, reset_token_expires = $3, updated_at = now() WHERE id = $1`,
    [id, hash, expires],
  )
}

/**
 * Atomically redeems a reset token: if the hash matches and hasn't expired, sets the new password,
 * bumps token_version (revoking every older JWT), clears the token and returns the user — in ONE statement,
 * so two simultaneous requests can never both succeed. Returns null for unknown/expired/used tokens.
 */
export async function consumeResetToken(hash, passwordHash) {
  return one(await query(
    `UPDATE users
        SET password_hash = $2, token_version = token_version + 1,
            reset_token_hash = NULL, reset_token_expires = NULL,
            otp_hash = NULL, otp_expires = NULL, otp_attempts = 0, updated_at = now()
      WHERE reset_token_hash = $1 AND reset_token_expires > now()
      RETURNING ${COLUMNS}`,
    [hash, passwordHash],
  ))
}

// ---- password OTP -------------------------------------------------------------------------------------------------

/** Stores a fresh OTP hash (replacing any earlier one) and resets the attempt counter. */
export async function setOtp(id, hash, expires) {
  await query(
    `UPDATE users SET otp_hash = $2, otp_expires = $3, otp_attempts = 0, otp_sent_at = now(), updated_at = now() WHERE id = $1`,
    [id, hash, expires],
  )
}

/**
 * Counts one verification attempt BEFORE the code is compared, in a single statement, so parallel guesses
 * can't beat the limit. Returns { id, otpHash, attempts } while a live OTP with attempts left exists, else null.
 */
export async function bumpOtpAttempt(email, maxAttempts) {
  return one(await query(
    `UPDATE users SET otp_attempts = otp_attempts + 1
      WHERE email = $1 AND otp_hash IS NOT NULL AND otp_expires > now() AND otp_attempts < $2
      RETURNING id, otp_hash AS "otpHash", otp_attempts AS attempts`,
    [email, maxAttempts],
  ))
}

/** Invalidates the OTP (after too many wrong tries, or when the email could not be sent) and lifts the resend cooldown. */
export async function clearOtp(id) {
  await query(`UPDATE users SET otp_hash = NULL, otp_expires = NULL, otp_attempts = 0, otp_sent_at = NULL WHERE id = $1`, [id])
}

/** Atomically swaps a correct OTP for a reset token: only one of several simultaneous correct requests wins. */
export async function exchangeOtpForResetToken(id, otpHash, resetHash, resetExpires) {
  return one(await query(
    `UPDATE users SET reset_token_hash = $3, reset_token_expires = $4,
            otp_hash = NULL, otp_expires = NULL, otp_attempts = 0, updated_at = now()
      WHERE id = $1 AND otp_hash = $2 AND otp_expires > now()
      RETURNING id`,
    [id, otpHash, resetHash, resetExpires],
  ))
}

/** What the API may ever return about a user. */
export const toPublicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt })
