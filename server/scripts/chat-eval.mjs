// Offline retrieval check for the chatbot (no network, no LLM): every in-scope question must retrieve a chunk
// from the expected page, and every out-of-scope question must be refused.  Run: npm run test:chat
import { env } from '../src/config/env.js'
import { retrieveBm25 as retrieve } from '../src/services/rag/retrieve.js'
import { answer, NO_ANSWER } from '../src/services/chat.service.js'
import { ASK_NAME } from '../src/services/smalltalk.js'

const inScope = [
  ['Do you build mobile apps?', '/app-development/'],
  ['Where is your Dubai office?', '/about-us/'],
  ['What is READ ERP?', '/real-estate-erp/'],
  ['How much does web development cost?', '/web-development-services/'],
  ['Do you offer SEO in Lahore?', '/best-seo-services-in-pakistan/'],
  ['Who is the founder?', '/team/'],
  ['Are you hiring?', '/careers/'],
  ['Do you do penetration testing?', '/penetration-testing/'],
  ['What happened with EM EN Caffe?', '/case-studies/'],
  ['What is your phone number?', '/about-us/'],
  ['pricing?', null],
  ['Do you offer a CRM?', null],
]
const outOfScope = ['What is the capital of France?', 'tell me a joke', 'what is the weather today', 'can you write me a poem about cats', 'who won the cricket world cup', 'asdfgh qwerty']

let fails = 0
const check = (ok, label, extra = '') => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : '  ' + extra}`) }

for (const [q, url] of inScope) {
  const r = retrieve(q)
  const urls = r.hits.map((h) => h.chunk.url)
  check(r.confident && (!url || urls.slice(0, 3).includes(url)), `in scope: "${q}"`, `confident=${r.confident} top=${urls.slice(0, 3)}`)
}
for (const q of outOfScope) check(!retrieve(q).confident, `refused: "${q}"`)

// Follow-up keeps its topic via the previous user message.
const f = retrieve('how long does it take?', { previous: 'Do you do penetration testing?' })
check(f.hits.some((h) => h.chunk.url === '/penetration-testing/'), 'follow-up uses previous question for context')

// Without an API key the service still answers from the content, with sources, and refuses off-topic questions.
env.embedding.provider = '' // this suite is BM25-only and offline
env.chat.groqKey = env.chat.apiKey = '' // this suite never calls a real LLM, even when .env has keys
const a = await answer('Do you build mobile apps?')
check(a.mode === 'retrieval' && a.sources.length > 0 && a.answer.length > 40, `answer() mode=${a.mode}`)
const n = await answer('tell me a joke')
check(n.mode === 'no-answer' && n.answer === NO_ANSWER && n.sources.length === 0, 'answer() declines off-topic')

// Provider chain with a stubbed network: Groq -> Anthropic -> retrieval fallback. No real API calls.
{
  const saved = { ...env.chat }
  const realFetch = globalThis.fetch
  const calls = []
  let plan = {}
  globalThis.fetch = async (url, o) => {
    const who = String(url).includes('groq') ? 'groq' : 'anthropic'
    calls.push(who)
    const r = plan[who]
    if (r === 'hang') return new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' }))))
    if (typeof r === 'number') return new Response('{}', { status: r })
    return new Response(JSON.stringify(who === 'groq' ? { choices: [{ message: { content: 'groq answer' } }] } : { content: [{ type: 'text', text: 'claude answer' }] }), { status: 200 })
  }
  const quiet = console.error; console.error = () => {}
  Object.assign(env.chat, { groqKey: 'g', apiKey: 'a', provider: '', timeoutMs: 200 })
  const run = async (p, label, mode, provider, expectCalls) => {
    plan = p; calls.length = 0
    const r = await answer('Do you build mobile apps?')
    check(r.mode === mode && r.provider === provider && calls.join() === expectCalls, label, `got mode=${r.mode} provider=${r.provider} calls=${calls}`)
  }
  await run({}, 'chain: Groq answers first', 'llm', 'groq', 'groq')
  await run({ groq: 401 }, 'chain: Groq 401 -> Anthropic answers', 'llm', 'anthropic', 'groq,anthropic')
  await run({ groq: 429, anthropic: 500 }, 'chain: both fail -> retrieval fallback', 'retrieval', undefined, 'groq,anthropic')
  await run({ groq: 'hang', anthropic: 'hang' }, 'chain: both time out -> retrieval fallback', 'retrieval', undefined, 'groq,anthropic')
  env.chat.provider = 'anthropic'
  await run({}, 'CHAT_PROVIDER=anthropic skips Groq', 'llm', 'anthropic', 'anthropic')
  Object.assign(env.chat, { groqKey: '', apiKey: '', provider: '' })
  await run({}, 'no keys -> retrieval, zero network calls', 'retrieval', undefined, '')
  Object.assign(env.chat, saved); globalThis.fetch = realFetch; console.error = quiet
}

// ---- small talk: greetings must never fall into the "no reliable information" refusal ----
{
  const asked = [{ role: 'assistant', content: 'Hello! ' + ASK_NAME }]
  for (const g of ['aoa', 'AOA', 'assalam o alaikum', 'Assalam-o-Alaikum', 'assalamualaikum', 'salam', 'hi', 'Hello!', 'hy', 'hey there', 'good morning']) {
    const r = await answer(g, [])
    check(r.mode === 'smalltalk' && r.answer !== NO_ANSWER && r.answer.includes(ASK_NAME) && r.sources.length === 0, `greeting: "${g}"`, r.mode)
  }
  check((await answer('aoa', [])).answer.startsWith('Wa alaikum assalam'), 'salam gets a salam reply')
  for (const q of ['hi, do you build mobile apps?', 'salam what is your price', 'hello I need a website', 'careers']) {
    check((await answer(q, [])).mode !== 'smalltalk', `greeting + question still goes to retrieval: "${q}"`)
  }
  const nm = await answer('my name is ahmed khan', asked)
  check(nm.mode === 'smalltalk' && nm.answer.includes('Nice to meet you, Ahmed Khan!'), 'name reply is acknowledged', nm.answer)
  check((await answer('Ali', asked)).answer.includes('Nice to meet you, Ali!'), 'bare name is acknowledged')
  check((await answer('Ali', [])).mode !== 'smalltalk', 'a bare word is not a name unless we asked')
  for (const q of ['do you build apps', 'I need a website', 'pricing', 'ali@x.com']) {
    check((await answer(q, asked)).mode !== 'smalltalk' || false, `not mistaken for a name: "${q}"`)
  }
  check((await answer('thanks!', [])).mode === 'smalltalk' && (await answer('bye', [])).mode === 'smalltalk', 'thanks and goodbye are handled')
}

console.log(fails ? `\n${fails} FAILED` : '\nALL PASS')
process.exit(fails ? 1 : 0)
