import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CornerDownLeft, MessageCircle, RotateCcw, X } from 'lucide-react'
import { useChat } from '../../hooks/useChat.js'
import { useDismiss } from '../../hooks/useDismiss.js'
import ChatAvatar from './ChatAvatar.jsx'
import ChatMessage from './ChatMessage.jsx'

const MAX = 800
const SUGGESTIONS = ['What services do you offer?', 'Do you build mobile apps?', 'How does pricing work?', 'Where are your offices?']

/** Floating "Ask HA" assistant, answered from the site's own content via POST /api/chat. */
export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const { messages, pending, send, reset, onlyGreeting } = useChat()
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
            <header className="flex items-center gap-3 bg-ink px-4 py-3 text-on-ink">
              <ChatAvatar size={40} online />
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="font-display text-base font-semibold leading-tight">Hamdan</h2>
                <p className="truncate text-xs text-ink-muted">Digital consultant · HA Technologies</p>
              </div>
              <button type="button" onClick={reset} aria-label="Start a new conversation" title="New conversation" className="rounded p-1.5 text-ink-muted transition hover:bg-white/10 hover:text-white">
                <RotateCcw size={17} aria-hidden="true" />
              </button>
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

            <div className="border-t border-border bg-white px-3 pb-2.5 pt-3">
              <form onSubmit={submit} className="relative">
                <label htmlFor={`${titleId}-q`} className="sr-only">Your question</label>
                <textarea
                  id={`${titleId}-q`}
                  ref={inputRef}
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e) }}
                  maxLength={MAX}
                  autoComplete="off"
                  placeholder="Ask HA about our services..."
                  className="block w-full resize-none rounded-xl border border-border bg-white py-2.5 pl-3.5 pr-12 text-sm leading-5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
                <button type="submit" disabled={!draft.trim() || pending} aria-label="Send message" className="absolute bottom-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary/10 disabled:hover:text-primary">
                  <CornerDownLeft size={16} aria-hidden="true" />
                </button>
              </form>
              <p className="mt-2 text-center text-[11px] leading-4 text-muted-foreground">Answers come from the HA Technologies site. Please don’t share passwords or payment details.</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Open chat: Ask HA'}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className="flex items-center gap-3 rounded-full border border-teal/40 bg-ink py-2 pl-2.5 pr-4 text-left text-on-ink shadow-lg transition-colors hover:border-teal sm:pr-5"
      >
        <ChatAvatar size={38} ring />
        <span className="hidden min-w-0 sm:block">
          <span className="block text-sm font-bold leading-tight text-white">Ask HA</span>
          <span className="block text-xs leading-tight text-ink-muted">Your Tech Guide</span>
        </span>
        {open ? <X size={22} className="text-teal" aria-hidden="true" /> : <MessageCircle size={22} className="text-teal" aria-hidden="true" />}
      </motion.button>
    </div>
  )
}
