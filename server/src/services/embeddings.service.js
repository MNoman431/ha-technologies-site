import crypto from 'node:crypto'
import { env } from '../config/env.js'

/** EmbeddingError.kind: 'auth' | 'rate' | 'quota' (daily limit) | 'shape' (malformed response) | 'timeout' | 'upstream' | 'config'. Callers fall back to BM25 on any of them. */
export class EmbeddingError extends Error {
  constructor(kind, message, extra = {}) { super(message); this.kind = kind; Object.assign(this, extra) }
}

const cfg = () => env.embedding
/** True when semantic search can run: not switched off and a provider with a key is configured. */
export const embeddingsEnabled = () => cfg().hybrid && (cfg().provider === 'fake' || Boolean(cfg().provider && cfg().key))
export const embeddingModel = () => cfg().model

// ---- providers ------------------------------------------------------------------------------------------------
// Both real providers are asked for `dimensions` values (768 by default) so one table fits either. Vectors are
// L2-normalised, because truncated embeddings are not unit length.
const gemini = {
  limit: 100,
  async call(texts, task, signal) {
    const { model, key, dimensions } = cfg()
    const taskType = task === 'query' ? 'RETRIEVAL_QUERY' : 'RETRIEVAL_DOCUMENT'
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`, {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ requests: texts.map((text) => ({ model: `models/${model}`, content: { parts: [{ text }] }, taskType, outputDimensionality: dimensions })) }),
    })
    return { res, vectors: (b) => b?.embeddings?.map((e) => e.values) }
  },
}

const openai = {
  limit: 64,
  async call(texts, _task, signal) {
    const { model, key, dimensions } = cfg()
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, input: texts, dimensions }),
    })
    return { res, vectors: (b) => b?.data?.slice().sort((a, c) => a.index - c.index).map((d) => d.embedding) }
  },
}

// Deterministic bag-of-words hashing: NOT semantic. Exists only so tests can exercise the pipeline without an API key.
const fake = {
  limit: 1000,
  async call(texts) {
    const { dimensions } = cfg()
    const vectors = texts.map((t) => {
      const v = new Array(dimensions).fill(0)
      for (const w of String(t).toLowerCase().match(/[a-z0-9]+/g) ?? []) {
        const h = crypto.createHash('md5').update(w).digest()
        v[h.readUInt16BE(0) % dimensions] += h[2] & 1 ? 1 : -1
      }
      return v
    })
    return { res: { ok: true, status: 200, json: async () => ({}) }, vectors: () => vectors }
  },
}

const PROVIDERS = { gemini, openai, fake }

const normalise = (v) => {
  const n = Math.hypot(...v) || 1
  return v.map((x) => x / n)
}

/** Strip the key from anything that might end up in a log line. */
const scrub = (s) => (cfg().key ? String(s).split(cfg().key).join('***') : String(s))

/** Gemini/OpenAI 429 bodies say how long to wait (RetryInfo) and which quota was hit (per minute vs per day). */
function parseRateLimit(text) {
  let retryAfterMs, daily = false
  try {
    const details = JSON.parse(text)?.error?.details ?? []
    for (const d of details) {
      if (typeof d.retryDelay === 'string') retryAfterMs = Math.ceil(Number.parseFloat(d.retryDelay) * 1000) || undefined
      for (const v of d.violations ?? []) if (/PerDay/i.test(v.quotaId ?? '')) daily = true
    }
  } catch { /* not JSON */ }
  return { retryAfterMs, daily }
}

let lastDocumentCallAt = 0
/** Keeps document embedding under EMBEDDING_RPM (free tiers) by spacing requests out. */
async function pace(count) {
  const { rpm } = cfg()
  if (!rpm) return
  const gap = (count / rpm) * 60_000
  const wait = lastDocumentCallAt + gap - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastDocumentCallAt = Date.now()
}

async function embedBatch(texts, task, { timeoutMs = cfg().timeoutMs } = {}) {
  const provider = PROVIDERS[cfg().provider]
  if (!provider) throw new EmbeddingError('config', 'No embedding provider configured')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const { res, vectors } = await provider.call(texts, task, controller.signal)
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) throw new EmbeddingError('auth', `${cfg().provider} rejected the API key (${res.status})`)
      const body = scrub((await res.text().catch(() => '')).slice(0, 4000))
      if (res.status === 429) {
        const { retryAfterMs, daily } = parseRateLimit(body)
        throw new EmbeddingError(daily ? 'quota' : 'rate', daily ? `${cfg().provider} daily embedding quota used up` : `${cfg().provider} embedding rate limit reached`, { retryAfterMs })
      }
      throw new EmbeddingError('upstream', `${cfg().provider} embedding error ${res.status}: ${body.slice(0, 160)}`)
    }
    let out = vectors(await res.json().catch(() => null))
    const dims = cfg().dimensions
    // Gemini embeddings are Matryoshka-style: if a response is longer than asked for, keeping the first N values is valid.
    if (Array.isArray(out) && cfg().provider === 'gemini') out = out.map((v) => (Array.isArray(v) && v.length > dims ? v.slice(0, dims) : v))
    if (!Array.isArray(out) || out.length !== texts.length || out.some((v) => !Array.isArray(v) || v.length !== dims)) {
      const got = Array.isArray(out) ? `${out.length} vectors of length ${[...new Set(out.map((v) => v?.length))].join('/')}` : 'no embeddings'
      throw new EmbeddingError('shape', `${cfg().provider} returned unexpected embeddings: sent ${texts.length} texts, got ${got}, expected ${dims} dimensions each`)
    }
    return out.map(normalise)
  } catch (err) {
    if (err instanceof EmbeddingError) throw err
    const timedOut = err.name === 'AbortError'
    throw new EmbeddingError(timedOut ? 'timeout' : 'upstream', timedOut ? 'embedding request timed out' : scrub(`embedding network error: ${err.message}`))
  } finally {
    clearTimeout(timer)
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Retries rate-limit (429) errors with the server's suggested delay, else exponential backoff. 'quota' (daily) is never retried. */
async function withRateLimitRetry(fn, { retries, onWait }) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn()
    } catch (err) {
      if (err.kind !== 'rate' || attempt >= retries) throw err
      const wait = Math.min(err.retryAfterMs ?? 15_000 * 2 ** attempt, 120_000) + 1000
      onWait?.(wait, attempt + 1, retries)
      await sleep(wait)
    }
  }
}

// ---- public API ------------------------------------------------------------------------------------------------

export const documentBatchSize = () => Math.min(cfg().batchSize, PROVIDERS[cfg().provider]?.limit ?? 50)

/**
 * Embeds documents (index script). Paced under EMBEDDING_RPM, 429s retried with the provider's suggested delay, and a
 * malformed response splits the batch in two and retries. Fails (with a clear message) only if retries run out or the
 * daily quota is gone.
 */
export async function embedDocuments(texts, { onWait } = {}) {
  const run = async (chunk) => {
    await pace(chunk.length)
    try {
      return await withRateLimitRetry(() => embedBatch(chunk, 'document', { timeoutMs: 60_000 }), { retries: 6, onWait })
    } catch (err) {
      if (err.kind === 'shape' && chunk.length > 1) {
        const mid = Math.ceil(chunk.length / 2)
        return [...(await run(chunk.slice(0, mid))), ...(await run(chunk.slice(mid)))]
      }
      throw err
    }
  }
  const size = documentBatchSize()
  const vectors = []
  for (let i = 0; i < texts.length; i += size) vectors.push(...(await run(texts.slice(i, i + size))))
  return vectors
}

const cache = new Map() // question -> vector. Small LRU so repeated questions cost nothing.
const CACHE_MAX = 200

/**
 * Embeds one visitor question (short timeout, cached). `patient` (scripts only) waits out rate limits and allows a longer timeout;
 * chat never uses it: a slow or limited embedding API must not slow answers down, it just means BM25 is used.
 */
export async function embedQuery(text, { patient = false } = {}) {
  const key = `${cfg().model}|${text}`
  if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v }
  const call = () => embedBatch([text], 'query', patient ? { timeoutMs: 30_000 } : undefined)
  const [vector] = patient ? await withRateLimitRetry(call, { retries: 6 }) : await call()
  cache.set(key, vector)
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value)
  return vector
}
