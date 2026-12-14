// Needs a real embedding key and an indexed table (npm run db:vector && npm run index:kb).
// 1) Compares BM25-only and hybrid on paraphrased questions that share few words with the site copy.
// 2) Prints the top cosine similarity for in-scope vs out-of-scope questions and suggests VECTOR_MIN_SIMILARITY.
// Run: npm run calibrate:vectors
import { env } from '../src/config/env.js'
import { closeDb } from '../src/db/index.js'
import { embedQuery, embeddingsEnabled } from '../src/services/embeddings.service.js'
import { retrieve, retrieveBm25 } from '../src/services/rag/retrieve.js'
import { searchVectors } from '../src/services/rag/vectorStore.js'

if (!embeddingsEnabled() || env.embedding.provider === 'fake') {
  console.error('Set GEMINI_API_KEY or OPENAI_API_KEY in server/.env first (and run `npm run index:kb`).')
  process.exit(1)
}

// [question, a page that should be among the top results]
const paraphrases = [
  ['I want someone to build an iPhone and Android application for my shop', '/app-development/'],
  ['how can people find my business when they search on Google', '/best-seo-services-in-pakistan/'],
  ['we need software to manage our property sales and payments', '/real-estate-erp/'],
  ['can you make a chatbot for our customers', '/ai-chatbot/'],
  ['is my company network safe from hackers', '/penetration-testing/'],
  ['who runs the company', '/team/'],
  ['do you have openings for developers', '/careers/'],
  ['where can I visit you in person', '/about-us/'],
  ['make me a logo and brand look', '/graphic-design-services-in-pakistan/'],
  ['move our servers to the cloud', '/cloud-services/'],
]
const inScope = ['Do you build mobile apps?', 'How much does web development cost?', 'Where is your Dubai office?', 'What is READ ERP?', 'Do you offer SEO in Lahore?', 'Are you hiring?', 'Do you do penetration testing?']
const outOfScope = ['What is the capital of France?', 'tell me a joke', 'what is the weather today', 'can you write me a poem about cats', 'who won the cricket world cup', 'how do I bake a chocolate cake', 'translate hello into Spanish']

// Free-tier keys allow ~100 requests a minute and answer 429 beyond that. Pace the calls and wait out any 429 (embedQuery
// {patient:true} retries with the provider's suggested delay). Embeddings are cached, so retrieve() below reuses them
// instead of calling the API again (chat itself never waits: it just falls back to BM25).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const PACE_MS = Number(process.env.CALIBRATE_PACE_MS ?? 700)
const warm = async (q) => { await embedQuery(q, { patient: true }); await sleep(PACE_MS) }
const top = async (q) => { await warm(q); return (await searchVectors(await embedQuery(q, { patient: true }), 1))?.[0]?.similarity ?? NaN }
const allQuestions = [...paraphrases.map(([q]) => q), ...inScope, ...outOfScope]
process.stdout.write(`Embedding ${allQuestions.length} test questions (paced for free-tier limits)…`)
try {
  for (const q of allQuestions) await warm(q)
  console.log(' done\n')
} catch (err) {
  console.error(`\nStopped: ${err.message}${err.kind === 'quota' ? ' (daily quota). Try again after it resets.' : ''}`)
  await closeDb()
  process.exit(1)
}
console.log(`provider ${env.embedding.provider}, model ${env.embedding.model}, ${env.embedding.dimensions} dims\n`)

let bm = 0, hy = 0
console.log('Paraphrased questions: is the expected page in the top 5?   (BM25 | hybrid)')
for (const [q, url] of paraphrases) {
  const b = retrieveBm25(q).hits.some((h) => h.chunk.url === url)
  const hr = await retrieve(q)
  const h = hr.hits.some((x) => x.chunk.url === url)
  bm += b; hy += h
  console.log(`  ${b ? 'yes' : ' no'} | ${h ? 'yes' : ' no'}   ${q}${hr.search === 'hybrid' ? '' : '   (!) fell back to BM25: vector search unavailable'}`)
}
console.log(`  recall@5: BM25 ${bm}/${paraphrases.length}, hybrid ${hy}/${paraphrases.length}\n`)

const ins = [], outs = []
console.log('Top cosine similarity:')
for (const q of inScope) { const s = await top(q); ins.push(s); console.log(`  in-scope   ${s.toFixed(3)}  ${q}`) }
for (const q of outOfScope) { const s = await top(q); outs.push(s); console.log(`  out-of-scope ${s.toFixed(3)}  ${q}`) }
const minIn = Math.min(...ins), maxOut = Math.max(...outs)
console.log(`\nlowest in-scope ${minIn.toFixed(3)}, highest out-of-scope ${maxOut.toFixed(3)}`)
if (minIn > maxOut) {
  console.log(`Clean gap. A safe starting value:  VECTOR_MIN_SIMILARITY=${((minIn + maxOut) / 2 + (minIn - maxOut) * 0.25).toFixed(2)}  (leans towards refusing; lower it if good questions get refused)`)
} else {
  console.log('The two groups overlap, so a similarity cut-off would let off-topic questions through. Leave VECTOR_MIN_SIMILARITY unset (BM25 keeps deciding what is answerable; vectors only improve ranking).')
}
await closeDb()
