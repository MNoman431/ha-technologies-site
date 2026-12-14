// Brings the vector table in line with src/knowledge/kb.json. Incremental and idempotent:
//   new chunk / changed text or title / different embedding model  -> embed + upsert
//   unchanged chunk                                                 -> untouched (no API call)
//   chunk no longer in kb.json                                      -> deleted
// Run after `npm run build:kb`:   npm run index:kb [-- --dry-run] [-- --force]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from '../src/config/env.js'
import { closeDb, query, withTransaction } from '../src/db/index.js'
import { documentBatchSize, embedDocuments, embeddingModel, embeddingsEnabled } from '../src/services/embeddings.service.js'
import { toVectorLiteral } from '../src/services/rag/vectorStore.js'

const args = new Set(process.argv.slice(2))
const dryRun = args.has('--dry-run')
const force = args.has('--force')
const { table } = env.embedding

const kbFile = process.env.KB_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/knowledge/kb.json') // KB_FILE: tests only
const kb = JSON.parse(fs.readFileSync(kbFile, 'utf8'))
if (!kb.chunks.every((c) => c.key && c.hash)) { console.error('[index:kb] kb.json has no chunk keys. Run `npm run build:kb` first.'); process.exit(1) }

// What gets embedded: title and section give a short chunk the context its body lacks.
const embeddingInput = (c) => `${c.title} — ${c.section}\n${c.text}`

try {
  if (!dryRun && !embeddingsEnabled()) {
    console.error('[index:kb] No embedding provider is configured. Set GEMINI_API_KEY or OPENAI_API_KEY in server/.env (and make sure HYBRID_SEARCH is not "off").')
    process.exit(1)
  }
  let existing
  try {
    existing = (await query(`SELECT chunk_key, content_hash, embedding_model FROM ${table}`)).rows
  } catch (err) {
    if (err.code === '42P01') { console.error(`[index:kb] Table "${table}" does not exist. Run \`npm run db:vector\` first.`); process.exit(1) }
    throw err
  }
  const have = new Map(existing.map((r) => [r.chunk_key, r]))
  const model = embeddingModel()

  const upserts = kb.chunks.filter((c) => {
    const row = have.get(c.key)
    return force || !row || row.content_hash !== c.hash || row.embedding_model !== model
  })
  const inKb = new Set(kb.chunks.map((c) => c.key))
  const deletes = existing.filter((r) => !inKb.has(r.chunk_key)).map((r) => r.chunk_key)
  const added = upserts.filter((c) => !have.has(c.key)).length

  console.log(`[index:kb] ${kb.chunks.length} chunks in kb.json, ${existing.length} rows in "${table}" (model ${model || 'n/a'})`)
  console.log(`[index:kb] to add: ${added}, to update: ${upserts.length - added}, to delete: ${deletes.length}, unchanged: ${kb.chunks.length - upserts.length}`)
  if (dryRun) { console.log('[index:kb] dry run — nothing written.'); process.exit(0) }
  if (!upserts.length && !deletes.length) { console.log('[index:kb] already up to date.'); process.exit(0) }

  // Embed and write one batch at a time. Every batch is a valid, idempotent upsert, so if the run stops part-way (rate limit,
  // daily quota, Ctrl+C) nothing is lost: re-running skips what is already indexed and carries on. Stale rows are removed last.
  const size = documentBatchSize()
  let done = 0
  const started = Date.now()
  try {
    for (let i = 0; i < upserts.length; i += size) {
      const rows = upserts.slice(i, i + size)
      const vectors = await embedDocuments(rows.map(embeddingInput), {
        onWait: (ms, attempt, max) => process.stdout.write(`\n[index:kb] rate limited by the embedding API, waiting ${Math.round(ms / 1000)}s (retry ${attempt}/${max})…`),
      })
      await withTransaction(async (client) => {
        await client.query(
          `INSERT INTO ${table} (chunk_key, url, title, section, type, text, content_hash, embedding, embedding_model, updated_at)
           SELECT k, u, ti, s, ty, tx, h, e::vector, $9, now()
             FROM unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[], $8::text[]) AS x(k, u, ti, s, ty, tx, h, e)
           ON CONFLICT (chunk_key) DO UPDATE SET
             url = EXCLUDED.url, title = EXCLUDED.title, section = EXCLUDED.section, type = EXCLUDED.type, text = EXCLUDED.text,
             content_hash = EXCLUDED.content_hash, embedding = EXCLUDED.embedding, embedding_model = EXCLUDED.embedding_model, updated_at = now()`,
          [rows.map((c) => c.key), rows.map((c) => c.url), rows.map((c) => c.title), rows.map((c) => c.section), rows.map((c) => c.type),
           rows.map((c) => c.text), rows.map((c) => c.hash), vectors.map(toVectorLiteral), model],
        )
      })
      done += rows.length
      process.stdout.write(`\r[index:kb] indexed ${done}/${upserts.length} (${Math.round((Date.now() - started) / 1000)}s)`)
    }
  } catch (err) {
    if (upserts.length) process.stdout.write('\n')
    const left = upserts.length - done
    console.error(`[index:kb] stopped after ${done} of ${upserts.length} chunks: ${err.message}`)
    console.error(`[index:kb] Nothing is lost: ${done} chunks are already saved. ${err.kind === 'quota' ? 'The daily quota is used up: re-run after it resets (or enable billing on the key\'s project).' : 'Re-run \`npm run index:kb\` to continue with the remaining ' + left + '.'}`)
    process.exitCode = 1
    process.exit(1)
  }
  if (upserts.length) process.stdout.write('\n')
  if (deletes.length) await query(`DELETE FROM ${table} WHERE chunk_key = ANY($1::text[])`, [deletes])
  const { rows: [n] } = await query(`SELECT count(*)::int AS n FROM ${table}`)
  console.log(`[index:kb] done. "${table}" now has ${n.n} rows.`)
} catch (err) {
  console.error(`[index:kb] failed: ${err.message}`)
  process.exitCode = 1
} finally {
  await closeDb()
}
