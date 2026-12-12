// User repository backed by PostgreSQL (Neon). Controllers only use these functions, so they never see SQL.
// Rows are returned camelCased with the same shape the old JSON store had.
import { query } from '../db/index.js'

const COLUMNS = `
  id, name, email,
  password_hash AS "passwordHash",
  token_version AS "tokenVersion",
  reset_token_hash AS "resetTokenHash",
  reset_token_expires AS "resetTokenExpires",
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
            reset_token_hash = NULL, reset_token_expires = NULL, updated_at = now()
      WHERE reset_token_hash = $1 AND reset_token_expires > now()
      RETURNING ${COLUMNS}`,
    [hash, passwordHash],
  ))
}

/** What the API may ever return about a user. */
export const toPublicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt })
