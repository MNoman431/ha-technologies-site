import { tokenize } from './tokenize.js'

const K1 = 1.4
const B = 0.75

/**
 * In-memory BM25 index over chunks. Title and section words are counted extra so a page about "SEO"
 * outranks a blog post that merely mentions it. `weights` lets whole source types be down-weighted.
 */
export class Bm25Index {
  constructor(chunks, typeWeights = {}) {
    this.chunks = chunks
    this.typeWeights = typeWeights
    this.docs = chunks.map((c) => {
      const tf = new Map()
      const add = (tokens, w) => { for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + w) }
      add(tokenize(c.text), 1)
      add(tokenize(c.title), 3)
      add(tokenize(c.section), 2)
      let len = 0
      for (const n of tf.values()) len += n
      return { tf, len }
    })
    this.avgLen = this.docs.reduce((a, d) => a + d.len, 0) / (this.docs.length || 1)
    this.df = new Map()
    for (const d of this.docs) for (const t of d.tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1)
  }

  idf(term) {
    const n = this.df.get(term) ?? 0
    return Math.log(1 + (this.docs.length - n + 0.5) / (n + 0.5))
  }

  /** terms: [{ term, weight }] → top-k [{ chunk, score, matched, terms }] */
  search(terms, k = 5) {
    const scored = []
    for (let i = 0; i < this.docs.length; i++) {
      const d = this.docs[i]
      let score = 0
      let matched = 0
      const terms_ = []
      for (const { term, weight } of terms) {
        const f = d.tf.get(term)
        if (!f) continue
        matched++
        terms_.push(term)
        score += weight * this.idf(term) * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / this.avgLen)))
      }
      if (score > 0) scored.push({ chunk: this.chunks[i], score: score * (this.typeWeights[this.chunks[i].type] ?? 1), matched, terms: terms_ })
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, k)
  }
}
