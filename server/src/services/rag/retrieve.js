import { expandQuery } from './tokenize.js'
import { env } from '../../config/env.js'
import { embedQuery, embeddingsEnabled } from '../embeddings.service.js'
import { chunkByKey, getIndex, TYPE_WEIGHTS } from './knowledge.js'
import { searchVectors } from './vectorStore.js'

// Below this score, or when the best chunk covers under half of the question's words, the question is
// treated as "not covered by our content" and no answer is generated from weak matches.
export const MIN_SCORE = 6.5
const MIN_COVERAGE = 0.5
const MIN_SCORE_SINGLE_WORD = 5 // "pricing?" can't score as high as a full sentence

/**
 * BM25-only retrieval (the lexical half of hybrid search, and the fallback when embeddings are unavailable).
 * `previous` (the user's earlier message) is blended in at low weight so follow-ups like "how long does it take?" keep their topic.
 * Returns { hits: [{ chunk, score }], confident }.
 */
export function retrieveBm25(question, { previous = '', k = 5, perUrl = 2 } = {}) {
  const q = expandQuery(question)
  const prev = previous ? expandQuery(previous).base : []
  const weights = new Map()
  const bump = (t, w) => weights.set(t, Math.max(weights.get(t) ?? 0, w))
  q.base.forEach((t) => bump(t, 1))
  q.extra.forEach((t) => bump(t, 0.45))
  // Only borrow context when the question itself is thin ("and the price?").
  if (q.base.length <= 3) prev.forEach((t) => bump(t, 0.35))
  const terms = [...weights].map(([term, weight]) => ({ term, weight }))
  if (!terms.length) return { hits: [], confident: false, raw: [], thin: false, search: 'bm25' }

  const raw = getIndex().search(terms, k * 4)
  // Diversity: at most `perUrl` chunks from one page, so one long page can't fill the whole context.
  const seen = new Map()
  const hits = []
  for (const h of raw) {
    const n = seen.get(h.chunk.url) ?? 0
    if (n >= perUrl) continue
    seen.set(h.chunk.url, n + 1)
    hits.push(h)
    if (hits.length === k) break
  }
  const top = hits[0]
  const coverage = top && q.base.length ? q.base.filter((t) => top.terms.includes(t)).length / q.base.length : 0
  const thin = q.base.length <= 1 // one-word questions ("pricing?") can only ever cover 0% or 100%
  const floor = thin ? MIN_SCORE_SINGLE_WORD : MIN_SCORE
  return { hits, confident: Boolean(top && top.score >= floor && (thin || coverage >= MIN_COVERAGE)), raw, thin: q.base.length <= 3, search: 'bm25' }
}

// ---- hybrid -----------------------------------------------------------------------------------------------------
const RRF_K = 60 // standard Reciprocal Rank Fusion constant: damps the advantage of rank 1 over rank 2, 3, …

/**
 * Hybrid retrieval: BM25 (lexical) and pgvector cosine similarity (semantic), merged with Reciprocal Rank Fusion.
 *  - "Is this question answerable from our content?" is still decided by the BM25 gate. Vectors can only make it
 *    answerable too when VECTOR_MIN_SIMILARITY has been calibrated and set; until then they only improve ranking.
 *  - Any failure (no key, API down, table missing, DB down, HYBRID_SEARCH=off) quietly returns the BM25 result.
 * Returns { hits: [{ chunk, score }], confident, search: 'hybrid' | 'bm25' }.
 */
export async function retrieve(question, { previous = '', k = 5, perUrl = 2 } = {}) {
  const lexical = retrieveBm25(question, { previous, k, perUrl })
  if (!embeddingsEnabled()) return lexical

  let semantic
  try {
    // A thin follow-up ("and the price?") is embedded together with the previous question so it keeps its topic.
    const text = lexical.thin && previous ? `${previous}\n${question}` : question
    semantic = await searchVectors(await embedQuery(text), 20)
  } catch (err) {
    console.error(`[rag] embedding unavailable, using BM25 only (${err.kind ?? 'error'}: ${err.message})`)
    return lexical
  }
  if (!semantic?.length) return lexical

  const byKey = chunkByKey()
  const scores = new Map() // key -> fused score
  lexical.raw.forEach((h, i) => scores.set(h.chunk.key, (scores.get(h.chunk.key) ?? 0) + 1 / (RRF_K + i + 1)))
  let rank = 0
  for (const v of semantic) {
    if (!byKey.has(v.key)) continue // vector row for a chunk that no longer exists in kb.json
    scores.set(v.key, (scores.get(v.key) ?? 0) + 1 / (RRF_K + ++rank))
  }

  const seen = new Map()
  const hits = []
  const ranked = [...scores].map(([key, s]) => ({ chunk: byKey.get(key), score: s * (TYPE_WEIGHTS[byKey.get(key).type] ?? 1) })).sort((a, b) => b.score - a.score)
  for (const h of ranked) {
    const n = seen.get(h.chunk.url) ?? 0
    if (n >= perUrl) continue
    seen.set(h.chunk.url, n + 1)
    hits.push(h)
    if (hits.length === k) break
  }

  const topSimilarity = semantic.find((v) => byKey.has(v.key))?.similarity ?? 0
  const semanticallyConfident = env.embedding.minSimilarity !== null && topSimilarity >= env.embedding.minSimilarity
  return { hits, confident: lexical.confident || semanticallyConfident, search: 'hybrid', topSimilarity }
}
