import pg from 'pg'
import { env } from '../config/env.js'

let pool = null
let runner = null // test hook: replaces the pool (see scripts/smoke.mjs)

/** Swap the query function (used by tests to run against an in-memory Postgres). */
export function setQueryRunner(fn) { runner = fn }

/**
 * Neon hands out URLs ending in ?sslmode=require. pg already treats that as verify-full (certificate checked);
 * spelling it out keeps the behaviour and silences pg's upcoming-change warning.
 */
export function normalizeDatabaseUrl(url) {
  try {
    const u = new URL(url)
    const mode = u.searchParams.get('sslmode')
    if (['prefer', 'require', 'verify-ca'].includes(mode) && !u.searchParams.has('uselibpqcompat')) {
      u.searchParams.set('sslmode', 'verify-full')
      return u.toString()
    }
  } catch { /* leave unparsable strings for pg to report */ }
  return url
}

function createPool() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not set. Copy server/.env.example to server/.env and paste your Neon connection string.')
  }
  const config = {
    connectionString: normalizeDatabaseUrl(env.databaseUrl),
    max: 5, // Neon's pooled endpoint multiplexes; a handful of connections is plenty here
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 20_000, // a suspended Neon compute can take several seconds to wake
  }
  // Neon requires TLS. A URL carrying ?sslmode=... is left to pg; otherwise enforce verified TLS for remote hosts.
  if (env.databaseSsl && !/[?&]sslmode=/.test(env.databaseUrl)) config.ssl = { rejectUnauthorized: true }
  pool = new pg.Pool(config)
  pool.on('error', (err) => console.error('[db] idle client error:', err.message)) // don't crash on dropped idle connections
  return pool
}

/** Parameterised query → { rows }. Always pass values via `params`, never string-concatenate. */
export function query(text, params) {
  if (runner) return runner(text, params)
  return (pool ?? createPool()).query(text, params)
}

/** Runs fn(client) inside BEGIN/COMMIT on one connection; any throw rolls everything back. Used by the index script. */
export async function withTransaction(fn) {
  const client = await (pool ?? createPool()).connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

export async function closeDb() {
  if (pool) { await pool.end(); pool = null }
}
