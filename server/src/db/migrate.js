import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { query } from './index.js'

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations')

/**
 * Applies every migrations/*.sql file not yet recorded in schema_migrations, in filename order.
 * Idempotent: a fresh Neon database gets the full schema, an existing one is left alone.
 */
export async function migrate() {
  await query(`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`)
  const done = new Set((await query('SELECT name FROM schema_migrations')).rows.map((r) => r.name))
  const files = (await fs.readdir(DIR)).filter((f) => f.endsWith('.sql')).sort()
  const applied = []
  for (const file of files) {
    if (done.has(file)) continue
    await query(await fs.readFile(path.join(DIR, file), 'utf8')) // multi-statement, runs as one implicit transaction
    await query('INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING', [file])
    applied.push(file)
  }
  return applied
}
