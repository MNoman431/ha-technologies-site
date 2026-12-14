// Hybrid-search test on a REAL pgvector (your Neon database), in a throw-away table that is dropped at the end.
// Uses a deterministic fake embedder, so it needs no API key and costs nothing. It proves the plumbing: the table, the
// incremental/idempotent ingest, cosine search, fusion, and every fallback to BM25. Embedding QUALITY needs a real key
// (see `npm run calibrate:vectors`).    Run: npm run test:hybrid
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { env } from '../src/config/env.js'
import { closeDb, query } from '../src/db/index.js'

if (!env.databaseUrl) { console.error('DATABASE_URL is required (this test uses a temporary table on your Neon database).'); process.exit(1) }

const table = `kb_test_${Date.now()}`
const childEnv = { ...process.env, KB_TABLE: table, EMBEDDING_PROVIDER: 'fake', EMBEDDING_MODEL: 'fake-hash-embedding', EMBEDDING_DIMENSIONS: '768', NODE_ENV: 'development', GEMINI_API_KEY: '', OPENAI_API_KEY: '' }
const run = (script, args = [], extra = {}) => spawnSync(process.execPath, [`scripts/${script}`, ...args], { env: { ...childEnv, ...extra }, encoding: 'utf8' })

let failed = 0
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + extra}`); if (!ok) failed++ }
const count = async () => (await query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n

const kb = JSON.parse(fs.readFileSync('src/knowledge/kb.json', 'utf8'))
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kbtest-'))
const kbFile = (chunks) => { const f = path.join(tmp, `kb-${Math.random().toString(36).slice(2)}.json`); fs.writeFileSync(f, JSON.stringify({ chunks })); return f }

try {
  // ---- setup ----
  let r = run('db-vector.mjs')
  check('db:vector creates the extension, table and HNSW index', r.status === 0 && /ready \(vector\(768\)/.test(r.stdout), r.stdout + r.stderr)
  r = run('db-vector.mjs'); check('db:vector is idempotent (second run succeeds)', r.status === 0, r.stderr)
  const idx = (await query(`SELECT indexdef FROM pg_indexes WHERE tablename = $1`, [table])).rows.map((x) => x.indexdef).join(' ')
  check('HNSW cosine index exists', /USING hnsw \(embedding vector_cosine_ops\)/.test(idx), idx)

  // ---- ingest ----
  r = run('index-knowledge.mjs', ['--dry-run'])
  check('dry run reports all chunks to add and writes nothing', /to add: 1033/.test(r.stdout) && (await count()) === 0, r.stdout + r.stderr)
  r = run('index-knowledge.mjs'); check('first index embeds and stores every chunk', r.status === 0 && (await count()) === kb.chunks.length, r.stdout + r.stderr)
  const keys = (await query(`SELECT count(DISTINCT chunk_key)::int AS n FROM ${table}`)).rows[0].n
  check('one row per chunk_key (no duplicates)', keys === kb.chunks.length)
  r = run('index-knowledge.mjs'); check('re-running changes nothing ("already up to date")', /already up to date/.test(r.stdout) && (await count()) === kb.chunks.length, r.stdout)

  // ---- incremental update: 1 edited, 1 removed, 1 new ----
  const edited = kb.chunks.map((c) => ({ ...c }))
  edited[10].text += ' Extra sentence added for the test.'
  edited[10].hash = 'changedhash000000000000'
  const removedKey = edited[20].key
  edited.splice(20, 1)
  edited.push({ ...kb.chunks[0], id: 99999, key: '/test-only/#brand-new', hash: 'newhash0000000000000000', url: '/test-only/', title: 'Test only', section: 'Brand new', text: 'A chunk that only exists in this test.' })
  const before = (await query(`SELECT chunk_key, updated_at FROM ${table}`)).rows
  const beforeAt = new Map(before.map((x) => [x.chunk_key, x.updated_at.toISOString()]))
  r = run('index-knowledge.mjs', [], { KB_FILE: kbFile(edited) })
  check('incremental run: 1 added, 1 updated, 1 deleted', /to add: 1, to update: 1, to delete: 1/.test(r.stdout), r.stdout + r.stderr)
  const after = new Map((await query(`SELECT chunk_key, updated_at FROM ${table}`)).rows.map((x) => [x.chunk_key, x.updated_at.toISOString()]))
  check('row count unchanged overall (1033 − 1 + 1) and removed chunk is gone', after.size === kb.chunks.length && !after.has(removedKey) && after.has('/test-only/#brand-new'))
  const touched = [...after].filter(([k, t]) => beforeAt.has(k) && beforeAt.get(k) !== t).map(([k]) => k)
  check('only the edited chunk was rewritten; all others untouched', touched.length === 1 && touched[0] === kb.chunks[10].key, touched.join())
  r = run('index-knowledge.mjs', [], { EMBEDDING_MODEL: 'another-model' })
  const models = (await query(`SELECT embedding_model, count(*)::int AS n FROM ${table} GROUP BY 1`)).rows
  check('switching embedding model re-embeds every chunk, no duplicates', models.length === 1 && models[0].embedding_model === 'another-model' && models[0].n === kb.chunks.length && (await count()) === kb.chunks.length, JSON.stringify(models))
  r = run('index-knowledge.mjs', [], { EMBEDDING_MODEL: 'fake-hash-embedding' })
  check('…and switching back works the same way', r.status === 0 && (await count()) === kb.chunks.length)
  await query(`DELETE FROM ${table} WHERE chunk_key = '/test-only/#brand-new'`)
  r = run('index-knowledge.mjs'); check('table converges back to kb.json exactly', (await count()) === kb.chunks.length && !/failed/.test(r.stderr), r.stdout + r.stderr)

  // ---- retrieval (in-process, against the temp table) ----
  Object.assign(env.embedding, { provider: 'fake', model: 'fake-hash-embedding', key: '', dimensions: 768, table, hybrid: true, minSimilarity: null, timeoutMs: 3000 })
  const { retrieve, retrieveBm25 } = await import('../src/services/rag/retrieve.js')
  const { resetVectorPause } = await import('../src/services/rag/vectorStore.js')
  const sample = kb.chunks.find((c) => c.type === 'service' && c.section.includes('How much'))
  const q = 'How much does web development cost in Pakistan?'
  const hy = await retrieve(q)
  const bm = retrieveBm25(q)
  check('hybrid search runs (search = "hybrid") and returns hits with sources', hy.search === 'hybrid' && hy.hits.length > 0 && hy.hits.every((h) => h.chunk.title && h.chunk.url))
  check('hybrid hits are valid kb chunks, at most 2 per page', hy.hits.every((h) => kb.chunks.some((c) => c.key === h.chunk.key)) && Math.max(...Object.values(hy.hits.reduce((m, h) => ((m[h.chunk.url] = (m[h.chunk.url] ?? 0) + 1), m), {}))) <= 2)
  check('chunks BM25 ranked first also appear in the fused results', hy.hits.some((h) => h.chunk.key === bm.hits[0].chunk.key))
  const exact = await retrieve(`${sample.title} — ${sample.section}\n${sample.text}`)
  check('querying with a chunk\'s own text finds that chunk first via cosine similarity', exact.hits[0].chunk.key === sample.key && exact.topSimilarity > 0.99, `${exact.hits[0].chunk.key} sim=${exact.topSimilarity}`)
  const sim = (await query(`SELECT 1 - (embedding <=> embedding) AS s FROM ${table} LIMIT 1`)).rows[0].s
  check('cosine similarity of a vector with itself is 1', Math.abs(sim - 1) < 1e-6)

  // grounding gate stays strict
  check('out-of-scope question is still NOT confident (hybrid)', !(await retrieve('tell me a joke')).confident && !(await retrieve('what is the capital of France?')).confident)
  check('in-scope question is confident (hybrid)', (await retrieve('Do you build mobile apps?')).confident)
  env.embedding.minSimilarity = -1
  check('gate wiring: VECTOR_MIN_SIMILARITY lets high-similarity vectors mark a question answerable', (await retrieve('tell me a joke')).confident === true)
  env.embedding.minSimilarity = null
  check('…and by default (unset) vectors never override the BM25 refusal', (await retrieve('tell me a joke')).confident === false)

  // ---- fallbacks: every one must silently return BM25 results ----
  env.embedding.hybrid = false
  check('HYBRID_SEARCH=off -> BM25 only', (await retrieve(q)).search === 'bm25')
  env.embedding.hybrid = true
  Object.assign(env.embedding, { provider: 'gemini', model: 'gemini-embedding-001', key: 'test-key-not-real' })
  const realFetch = globalThis.fetch; const quiet = console.error; const logs = []; console.error = (...a) => logs.push(a.join(' '))
  const stub = (impl) => { globalThis.fetch = async (url, o) => (String(url).includes('googleapis') ? impl(o) : realFetch(url, o)) }
  for (const [label, impl] of [
    ['embedding API 401', async () => new Response('{}', { status: 401 })],
    ['embedding API 429', async () => new Response('{}', { status: 429 })],
    ['embedding API 500 (error text containing the key)', async () => new Response('bad key test-key-not-real', { status: 500 })],
    ['embedding API timeout', (o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' }))))],
    ['malformed embedding response', async () => new Response(JSON.stringify({ embeddings: [{ values: [1, 2] }] }), { status: 200 })],
  ]) {
    stub(impl); env.embedding.timeoutMs = 200; resetVectorPause()
    const out = await retrieve(`${q} ${Math.random()}`)
    check(`${label} -> falls back to BM25 with the same hits`, out.search === 'bm25' && out.hits.length > 0 && out.hits[0].chunk.key === retrieveBm25(`${q}`).hits[0].chunk.key)
  }
  check('the API key never appears in any log line', !logs.some((l) => l.includes('test-key-not-real')), logs.join(' | ').slice(0, 200))
  globalThis.fetch = realFetch; console.error = quiet
  Object.assign(env.embedding, { provider: 'fake', model: 'fake-hash-embedding', key: '', timeoutMs: 3000, table: `${table}_missing` }); resetVectorPause()
  check('missing table -> falls back to BM25 (no crash)', (await retrieve(q)).search === 'bm25')
  Object.assign(env.embedding, { table, provider: '', key: '' }); resetVectorPause()
  check('no embedding provider/key -> BM25 only', (await retrieve(q)).search === 'bm25')

  // ---- the chat service end to end uses hybrid and still cites sources ----
  Object.assign(env.embedding, { provider: 'fake', model: 'fake-hash-embedding', table }); env.chat.groqKey = env.chat.apiKey = ''; resetVectorPause()
  const { answer, NO_ANSWER } = await import('../src/services/chat.service.js')
  const a = await answer('Do you build mobile apps?')
  check('answer(): hybrid search, sources as { title, url }, mode retrieval without an LLM key', a.search === 'hybrid' && a.mode === 'retrieval' && a.sources.length > 0 && a.sources.every((s) => s.title && s.url.startsWith('/')), JSON.stringify(a).slice(0, 200))
  const n = await answer('tell me a joke')
  check('answer(): off-topic still gets the "I don’t have reliable information" reply with no sources', n.mode === 'no-answer' && n.answer === NO_ANSWER && n.sources.length === 0)

  // ---- embedding client: batching, 429 backoff, malformed responses, 3072->768 (stubbed Gemini, no network) ----
  {
    const { embedDocuments, documentBatchSize, EmbeddingError } = await import('../src/services/embeddings.service.js')
    Object.assign(env.embedding, { provider: 'gemini', model: 'gemini-embedding-001', key: 'test-key-not-real', dimensions: 768, rpm: 0, batchSize: 25 })
    const realFetch = globalThis.fetch
    const vec = (n, len) => Array.from({ length: n }, () => ({ values: Array.from({ length: len }, (_, i) => (i % 7) + 1) }))
    const calls = []
    const stubGemini = (impl) => { globalThis.fetch = async (url, o) => { if (!String(url).includes('googleapis')) return realFetch(url, o); const body = JSON.parse(o.body); calls.push(body.requests.length); return impl(body, calls.length) } }
    const ok = (body, len = 768) => new Response(JSON.stringify({ embeddings: vec(body.requests.length, len) }), { status: 200 })
    check('Gemini batch size defaults to 25', documentBatchSize() === 25)
    stubGemini((b) => { check('each request carries model "models/gemini-embedding-001" and outputDimensionality 768', b.requests.every((x) => x.model === 'models/gemini-embedding-001' && x.outputDimensionality === 768 && x.taskType === 'RETRIEVAL_DOCUMENT')); return ok(b) })
    let out = await embedDocuments(Array.from({ length: 60 }, (_, i) => 'text ' + i))
    check('60 texts are sent as 25 + 25 + 10', calls.join() === '25,25,10' && out.length === 60 && out.every((v) => v.length === 768 && Math.abs(Math.hypot(...v) - 1) < 1e-6))
    calls.length = 0; stubGemini((b) => ok(b, 3072))
    out = await embedDocuments(['a', 'b'])
    check('a 3072-dim response is cut to 768 and re-normalised', out.every((v) => v.length === 768 && Math.abs(Math.hypot(...v) - 1) < 1e-6))
    calls.length = 0
    stubGemini((b, n) => (n === 1 ? new Response(JSON.stringify({ embeddings: vec(b.requests.length - 1, 768) }), { status: 200 }) : ok(b)))
    out = await embedDocuments(Array.from({ length: 10 }, (_, i) => 't' + i))
    check('malformed response (too few vectors) -> batch is split in two and retried', out.length === 10 && calls.join() === '10,5,5', calls.join())
    calls.length = 0
    const retryBody = JSON.stringify({ error: { code: 429, details: [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '0.2s' }] } })
    const t0 = Date.now()
    stubGemini((b, n) => (n === 1 ? new Response(retryBody, { status: 429 }) : ok(b)))
    out = await embedDocuments(['x'])
    check('429 with RetryInfo -> waits the suggested delay (+1s) then succeeds', out.length === 1 && calls.length === 2 && Date.now() - t0 >= 1100 && Date.now() - t0 < 4000, `${Date.now() - t0}ms`)
    calls.length = 0
    stubGemini(() => new Response(JSON.stringify({ error: { code: 429, details: [{ violations: [{ quotaId: 'EmbedContentRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }), { status: 429 }))
    let err; try { await embedDocuments(['x']) } catch (e) { err = e }
    check('daily quota exhausted -> clear "quota" error, no pointless retries', err instanceof EmbeddingError && err.kind === 'quota' && calls.length === 1, `${err?.kind} calls=${calls.length}`)
    globalThis.fetch = realFetch
  }

} catch (err) {
  console.error('ABORTED:', err.message); failed++
} finally {
  await query(`DROP TABLE IF EXISTS ${table}`).catch(() => {})
  const left = (await query(`SELECT count(*)::int AS n FROM pg_tables WHERE tablename LIKE 'kb_test_%'`).catch(() => ({ rows: [{ n: '?' }] }))).rows[0].n
  console.log(`cleanup: temporary table dropped (leftover kb_test_* tables: ${left})`)
  fs.rmSync(tmp, { recursive: true, force: true })
  await closeDb()
}
console.log(failed ? `\n${failed} FAILED` : '\nAll hybrid checks passed')
process.exit(failed ? 1 : 0)
