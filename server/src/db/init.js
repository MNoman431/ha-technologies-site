import { query } from './index.js'
import { migrate } from './migrate.js'

/** Connects, verifies the database answers, and brings the schema up to date. Call once before listening. */
export async function initDatabase() {
  await query('SELECT 1')
  const applied = await migrate()
  if (applied.length) console.log(`[db] applied migrations: ${applied.join(', ')}`)
  else console.log('[db] schema up to date')
}
