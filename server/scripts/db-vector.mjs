// One-time (idempotent) setup for semantic search: enables pgvector and creates the chunk table + HNSW index.
// Run:  npm run db:vector       Deliberately NOT part of the automatic start-up migrations, so a pgvector problem
// can never stop the API (and with it login) from starting.
import { env } from '../src/config/env.js'
import { closeDb, query } from '../src/db/index.js'

const { table, dimensions } = env.embedding
try {
  await query('CREATE EXTENSION IF NOT EXISTS vector')
  await query(`
    CREATE TABLE IF NOT EXISTS ${table} (
      chunk_key       text PRIMARY KEY,                -- stable: page url + section (see build-knowledge.mjs)
      url             text NOT NULL,
      title           text NOT NULL,
      section         text NOT NULL,
      type            text NOT NULL,
      text            text NOT NULL,
      content_hash    text NOT NULL,                   -- sha256 of title+section+text: changes => re-embed
      embedding       vector(${dimensions}) NOT NULL,
      embedding_model text NOT NULL,                   -- rows from another model are ignored and re-embedded
      updated_at      timestamptz NOT NULL DEFAULT now()
    )`)
  await query(`CREATE INDEX IF NOT EXISTS ${table}_embedding_hnsw ON ${table} USING hnsw (embedding vector_cosine_ops)`)
  await query(`CREATE INDEX IF NOT EXISTS ${table}_model_idx ON ${table} (embedding_model)`)

  const { rows: [col] } = await query(
    `SELECT atttypmod AS dims FROM pg_attribute WHERE attrelid = $1::regclass AND attname = 'embedding'`, [table])
  const { rows: [ext] } = await query(`SELECT extversion FROM pg_extension WHERE extname = 'vector'`)
  const { rows: [count] } = await query(`SELECT count(*)::int AS n FROM ${table}`)
  console.log(`[db:vector] pgvector ${ext.extversion} enabled; table "${table}" ready (vector(${col.dims}), HNSW cosine index, ${count.n} rows).`)
  if (col.dims !== dimensions) {
    console.error(`[db:vector] WARNING: the table holds ${col.dims}-dimension vectors but EMBEDDING_DIMENSIONS=${dimensions}. ` +
      `Set EMBEDDING_DIMENSIONS=${col.dims}, or drop the table and run this again to change it.`)
    process.exitCode = 1
  }
} catch (err) {
  console.error(`[db:vector] failed: ${err.message}`)
  process.exitCode = 1
} finally {
  await closeDb()
}
