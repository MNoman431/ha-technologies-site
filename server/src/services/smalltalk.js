// Deterministic small talk for the chat widget: greetings, thanks, goodbyes and "what's your name" follow-ups.
// Handled BEFORE retrieval so "hi" / "aoa" never hit the "no reliable information" fallback, and it costs no LLM call.
// Replies are fixed text (only a sanitised first name is echoed back), so there is nothing here for a prompt to hijack.

export const ASK_NAME = 'May I know your name?'
const TOPICS = 'our services, products, work, team or careers'

const words = (s) => s.toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/).filter(Boolean)

// "aoa", "assalam o alaikum", "salam", "slm", "assalamualaikum wr wb", "walaikum assalam"
const SALAM_WORD = /^(aoa|a?s+a?l+a+m+[a-z]{0,18}|slm[a-z]{0,6}|w[a-z]{0,3}laik[a-z]{0,14}|[a-z]{0,4}laik[a-z]{0,10}|o|e|u|wa|wr|wb|rahmatullah|barakatuh|dear|sir|team|hamdan|bhai)$/
const isSalam = (msg) => {
  const w = words(msg)
  return w.length > 0 && w.length <= 6 && w.every((x) => SALAM_WORD.test(x)) && w.some((x) => /^(aoa|a?s+a?l+a+m|slm|w[a-z]{0,3}laik)/.test(x))
}

const HELLO = /^(h+i+|h+e+l+o+w?|he+y+a?|h+y+|hola|howdy|yo|greetings|morning|afternoon|evening)$/
const FILLER = new Set(['there', 'good', 'day', 'dear', 'sir', 'madam', 'maam', 'bhai', 'team', 'all', 'everyone', 'again', 'ha', 'hamdan', 'to', 'and'])
const isHello = (msg) => {
  const w = words(msg)
  return w.length > 0 && w.length <= 6 && w.some((x) => HELLO.test(x)) && w.every((x) => HELLO.test(x) || FILLER.has(x))
}

const THANKS = /^(thanks?|thx|thank|you|so|much|very|a|lot|shukriya|shukria|jazakallah|jazak|allah|khair|ok|okay|great|cool|nice|awesome|perfect|got|it|ty|appreciated|appreciate|alright)$/
const isThanks = (msg) => {
  const w = words(msg)
  return w.length > 0 && w.length <= 6 && w.some((x) => /^(thanks?|thx|thank|shukriya|shukria|jazakallah|jazak|ty)$/.test(x)) && w.every((x) => THANKS.test(x))
}

const BYE = /^(bye+|goodbye|good|night|see|you|later|take|care|allah|khuda|hafiz|hafaz|ttyl|cya|tc)$/
const isBye = (msg) => {
  const w = words(msg)
  return w.length > 0 && w.length <= 5 && w.some((x) => /^(bye+|goodbye|hafiz|hafaz|ttyl|cya|tc|later)$/.test(x)) && w.every((x) => BYE.test(x))
}

// Only treated as a name when we have just asked for one. Anything that looks like a question or request is left to the RAG path.
const INTRO = /^(?:my\s+name\s+is|name\s+is|i\s*am|i'?m|im|this\s+is|it'?s|its|call\s+me|mera\s+naam|mera\s+name|main|me)\s+/i
const NOT_NAMES = new Set(('what who where when why how which can could do does did is are will would should have has want need looking help price pricing cost quote quotation service services ' +
  'app apps website web seo marketing design software developer development team career careers job jobs contact office offices ai crm erp yes no ok okay sure hi hello hey aoa salam thanks thank please you your').split(' '))
function extractName(message) {
  if (message.length > 40 || /[?\d@/\\:]/.test(message)) return null
  const stripped = message.trim().replace(/[.!,]+$/g, '').replace(INTRO, '').replace(/\s+(hai|hain)$/i, '')
  const parts = stripped.split(/\s+/).filter(Boolean)
  if (parts.length === 0 || parts.length > 3) return null
  if (!parts.every((p) => /^[\p{L}][\p{L}'-]{0,19}$/u.test(p))) return null
  if (parts.some((p) => NOT_NAMES.has(p.toLowerCase()))) return null
  return parts.map((p) => p[0].toUpperCase() + p.slice(1).toLowerCase()).join(' ')
}

const askedForName = (history) => {
  const last = history.at(-1)
  return last?.role === 'assistant' && last.content.includes(ASK_NAME)
}

/** @returns {string|null} a reply for greetings/thanks/goodbyes/name replies, or null to continue to retrieval. */
export function smallTalk(message, history = []) {
  if (isSalam(message)) return `Wa alaikum assalam! I’m Hamdan, a digital consultant at HA Technologies. ${ASK_NAME}`
  if (isHello(message)) return `Hello! I’m Hamdan, a digital consultant at HA Technologies. ${ASK_NAME}`
  if (isThanks(message)) return `You’re welcome! If you have more questions about ${TOPICS}, just ask.`
  if (isBye(message)) return 'Thanks for stopping by. Whenever you’re ready to talk about your project, I’m here. Have a great day!'
  if (askedForName(history)) {
    const name = extractName(message)
    if (name) return `Nice to meet you, ${name}! I can help with ${TOPICS}. What are you looking for today?`
  }
  return null
}
