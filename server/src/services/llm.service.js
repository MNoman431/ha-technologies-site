import { env } from '../config/env.js'

/** LlmError.kind: 'auth' | 'rate' | 'timeout' | 'upstream' — callers degrade to retrieval on any of them. */
export class LlmError extends Error {
  constructor(kind, message) { super(message); this.kind = kind }
}

// ---- providers ------------------------------------------------------------------------------------------------
const anthropic = {
  name: 'anthropic',
  model: () => env.chat.model,
  enabled: () => Boolean(env.chat.apiKey),
  url: 'https://api.anthropic.com/v1/messages',
  headers: () => ({ 'x-api-key': env.chat.apiKey, 'anthropic-version': '2023-06-01' }),
  body: ({ system, messages }) => ({ model: env.chat.model, max_tokens: env.chat.maxTokens, temperature: 0.2, system, messages }),
  text: (b) => b?.content?.filter((c) => c.type === 'text').map((c) => c.text).join('\n'),
}

// Groq exposes an OpenAI-compatible chat-completions API; the system prompt is just the first message.
const groq = {
  name: 'groq',
  model: () => env.chat.groqModel,
  enabled: () => Boolean(env.chat.groqKey),
  url: 'https://api.groq.com/openai/v1/chat/completions',
  headers: () => ({ authorization: `Bearer ${env.chat.groqKey}` }),
  body: ({ system, messages }) => ({
    model: env.chat.groqModel,
    // Reasoning models (gpt-oss) spend completion tokens on thinking; keep it short so the answer isn't cut off.
    ...(/gpt-oss/.test(env.chat.groqModel) && { reasoning_effort: 'low' }),
    max_tokens: Math.max(env.chat.maxTokens, 700),
    temperature: 0.2,
    messages: [{ role: 'system', content: system }, ...messages],
  }),
  text: (b) => b?.choices?.[0]?.message?.content,
}

const ALL = { groq, anthropic }

/** Enabled providers in the order they are tried. CHAT_PROVIDER restricts it to one. */
export function activeProviders() {
  const forced = ALL[env.chat.provider]
  const list = forced ? [forced] : [groq, anthropic]
  return list.filter((p) => p.enabled())
}

export const llmEnabled = () => activeProviders().length > 0

async function callProvider(p, { system, messages }) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), env.chat.timeoutMs)
  let res
  try {
    res = await fetch(p.url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'content-type': 'application/json', ...p.headers() },
      body: JSON.stringify(p.body({ system, messages })),
    })
  } catch (err) {
    const timedOut = err.name === 'AbortError'
    throw new LlmError(timedOut ? 'timeout' : 'upstream', timedOut ? `${p.name} request timed out` : `${p.name} network error: ${err.message}`)
  } finally {
    clearTimeout(timer)
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 200)
    if (res.status === 401 || res.status === 403) throw new LlmError('auth', `${p.name} rejected the API key (${res.status})`)
    if (res.status === 429) throw new LlmError('rate', `${p.name} rate limit reached`)
    throw new LlmError('upstream', `${p.name} error ${res.status}: ${detail}`)
  }
  const text = p.text(await res.json().catch(() => null))?.trim()
  if (!text) throw new LlmError('upstream', `${p.name} returned no text`)
  return text
}

/**
 * Generate with the first provider that works; a failing provider falls through to the next.
 * Resolves { text, provider, model }. Throws the LAST LlmError if every provider failed (or none is configured).
 */
export async function generate(input) {
  const providers = activeProviders()
  if (!providers.length) throw new LlmError('upstream', 'No LLM provider configured')
  let last
  for (const p of providers) {
    try {
      return { text: await callProvider(p, input), provider: p.name, model: p.model() }
    } catch (err) {
      if (!(err instanceof LlmError)) throw err
      console.error(`[chat] ${err.message}`)
      last = err
    }
  }
  throw last
}
