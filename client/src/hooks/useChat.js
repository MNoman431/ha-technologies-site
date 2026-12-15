import { useCallback, useRef, useState } from 'react'
import { sendChat } from '../services/api.js'

const GREETING = 'Hi! I’m Hamdan, HA Technologies’ digital consultant. Ask me about our services, products, work, team or careers.'

/** Chat state for the widget: messages, send(), and a pending flag. History sent to the API is capped. */
export function useChat() {
  const [messages, setMessages] = useState([{ id: 0, role: 'assistant', content: GREETING, sources: [] }])
  const [pending, setPending] = useState(false)
  const nextId = useRef(1)
  const busy = useRef(false)

  const send = useCallback(async (text) => {
    const message = text.trim()
    if (!message || busy.current) return
    busy.current = true
    const history = messages.filter((m) => m.id !== 0 && !m.error).map(({ role, content }) => ({ role, content }))
    setMessages((m) => [...m, { id: nextId.current++, role: 'user', content: message }])
    setPending(true)
    try {
      const res = await sendChat({ message, history })
      setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', content: res.answer, sources: res.sources ?? [] }])
    } catch (err) {
      setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', error: true, content: err.message || 'Something went wrong. Please try again.', retry: message }])
    } finally {
      busy.current = false
      setPending(false)
    }
  }, [messages])

  // Start over. Ignored while a reply is in flight so a late answer can't land in the new conversation.
  const reset = useCallback(() => {
    if (busy.current) return
    nextId.current = 1
    setMessages([{ id: 0, role: 'assistant', content: GREETING, sources: [] }])
  }, [])

  return { messages, pending, send, reset, onlyGreeting: messages.length === 1 }
}
