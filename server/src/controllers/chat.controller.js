import { answer } from '../services/chat.service.js'
import { AppError } from '../utils/AppError.js'

const MAX_MESSAGE = 800
const MAX_HISTORY = 8
const MAX_HISTORY_CHARS = 1500

/** Clean, bounded history: only user/assistant turns, trimmed, with an alternating start. */
function cleanHistory(raw) {
  if (raw === undefined) return []
  if (!Array.isArray(raw)) throw new AppError(422, 'history must be a list of messages.', { history: 'Invalid history.' })
  return raw
    .slice(-MAX_HISTORY)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_HISTORY_CHARS) }))
}

/** POST /api/chat  { message, history? } → { ok, answer, sources, mode } */
export async function chat(req, res) {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim().replace(/\s+/g, ' ') : ''
  if (!message) throw new AppError(422, 'Please type a question.', { message: 'Please type a question.' })
  if (message.length > MAX_MESSAGE) throw new AppError(422, `Please keep your question under ${MAX_MESSAGE} characters.`, { message: 'Message is too long.' })

  const result = await answer(message, cleanHistory(req.body?.history))
  res.json({ ok: true, ...result })
}
