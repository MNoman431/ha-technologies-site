import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Send, X } from 'lucide-react'
import { useChat } from '../../hooks/useChat.js'
import { useDismiss } from '../../hooks/useDismiss.js'
import ChatMessage from './ChatMessage.jsx'

const MAX = 800
const SUGGESTIONS = ['What services do you offer?', 'Do you build mobile apps?', 'How does pricing work?', 'Where are your offices?']

/** Floating "Ask HA" assistant, answered from the site's own content via POST /api/chat. */
export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const { messages, pending, send, onlyGreeting } = useChat()
  const panelRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const launcherRef = useRef(null)
  const titleId = useId()

  // Escape closes (and returns focus to the launcher). A press elsewhere does not: people read the site while chatting.
  useDismiss(panelRef, open, (why) => {
    if (why === 'escape') {
      setOpen(false)
      launcherRef.current?.focus()
    }
  })
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }) }, [messages, pending])

  const submit = (e) => {
    e.preventDefault()
    if (!draft.trim() || pending) return
    send(draft)
    setDraft('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            ref={panelRef}
            role="dialog"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ transformOrigin: 'bottom right' }}
            className="absolute bottom-16 right-0 flex h-[min(34rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-[24rem] flex-col overflow-hidden rounded-xl border border-border bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between bg-ink px-4 py-3 text-on-ink">
              <div>
                <h2 id={titleId} className="font-display text-base font-semibold">Ask HA</h2>
                <p className="text-xs text-ink-muted">Answers from the HA Technologies site</p>
              </div>
              <button type="button" onClick={() => { setOpen(false); launcherRef.current?.focus() }} aria-label="Close chat" className="rounded p-1.5 text-ink-muted transition hover:bg-white/10 hover:text-white">
                <X size={18} aria-hidden="true" />
              </button>
            </header>

            <ul ref={listRef} role="log" aria-live="polite" aria-label="Conversation" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
              {messages.map((m) => (
                <ChatMessage key={m.id} message={m} onRetry={send} onNavigate={() => window.matchMedia('(max-width: 639px)').matches && setOpen(false)} />
              ))}
              {pending && (
                <li className="flex" aria-label="Ask HA is typing">
                  <span className="flex gap-1 rounded-lg bg-muted px-3.5 py-3" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />
                    ))}
                  </span>
                </li>
              )}
            </ul>

            {onlyGreeting && (
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={submit} className="flex items-center gap-2 border-t border-border bg-white p-3">
              <label htmlFor={`${titleId}-q`} className="sr-only">Your question</label>
              <input
                id={`${titleId}-q`}
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={MAX}
                autoComplete="off"
                placeholder="Ask about our services…"
                className="min-w-0 flex-1 rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              <button type="submit" disabled={!draft.trim() || pending} aria-label="Send message" className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">
                <Send size={16} aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Open chat: Ask HA'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="flex h-14 items-center gap-2 rounded-full bg-primary px-4 text-white shadow-lg transition-colors hover:bg-primary-hover sm:px-5"
      >
        {open ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
        <span className="hidden text-sm font-semibold sm:inline">{open ? 'Close' : 'Ask HA'}</span>
      </motion.button>
    </div>
  )
}
