import { expandQuery } from './tokenize.js'
import { getIndex } from './knowledge.js'

// Below this score, or when the best chunk covers under half of the question's words, the question is
// treated as "not covered by our content" and no answer is generated from weak matches.
export const MIN_SCORE = 6.5
const MIN_COVERAGE = 0.5
const MIN_SCORE_SINGLE_WORD = 5 // "pricing?" can't score as high as a full sentence

/**
 * Retrieve the chunks most relevant to the question.
 * `previous` (the user's earlier message) is blended in at low weight so follow-ups like "how long does it take?" keep their topic.
 * Returns { hits: [{ chunk, score }], confident }.
 */
export function retrieve(question, { previous = '', k = 5, perUrl = 2 } = {}) {
  const q = expandQuery(question)
  const prev = previous ? expandQuery(previous).base : []
  const weights = new Map()
  const bump = (t, w) => weights.set(t, Math.max(weights.get(t) ?? 0, w))
  q.base.forEach((t) => bump(t, 1))
  q.extra.forEach((t) => bump(t, 0.45))
  // Only borrow context when the question itself is thin ("and the price?").
  if (q.base.length <= 3) prev.forEach((t) => bump(t, 0.35))
  const terms = [...weights].map(([term, weight]) => ({ term, weight }))
  if (!terms.length) return { hits: [], confident: false }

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
  return { hits, confident: Boolean(top && top.score >= floor && (thin || coverage >= MIN_COVERAGE)) }
}
