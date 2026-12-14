import { env } from '../../config/env.js'
import { query } from '../../db/index.js'
import { embeddingModel } from '../embeddings.service.js'

// If the table is missing, or the database is down, vector search is skipped for a while instead of retried on every message.
let pausedUntil = 0
const PAUSE_MS = 60_000

export const toVectorLiteral = (v) => `[${v.join(',')}]`

/**
 * Nearest chunks by cosine distance (pgvector `<=>`). Returns [{ key, similarity }] best-first (similarity = 1 − distance),
 * or null when vector search can't be used right now. Never throws: retrieval then falls back to BM25.
 */
export async function searchVectors(embedding, limit = 20) {
  if (Date.now() < pausedUntil) return null
  try {
    const { rows } = await query(
      `SELECT chunk_key AS key, 1 - (embedding <=> $1::vector) AS similarity
         FROM ${env.embedding.table}
        WHERE embedding_model = $2
        ORDER BY embedding <=> $1::vector
        LIMIT $3`,
      [toVectorLiteral(embedding), embeddingModel(), limit],
    )
    return rows.map((r) => ({ key: r.key, similarity: Number(r.similarity) }))
  } catch (err) {
    pausedUntil = Date.now() + PAUSE_MS
    const why = err.code === '42P01' ? 'table missing: run `npm run db:vector` then `npm run index:kb`' : err.message
    console.error(`[rag] vector search unavailable, using BM25 only for ${PAUSE_MS / 1000}s (${why})`)
    return null
  }
}

/** Test hook. */
export const resetVectorPause = () => { pausedUntil = 0 }
