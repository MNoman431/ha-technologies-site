import { Link } from 'react-router-dom'

/** One chat bubble. Assistant answers may list the site pages they were drawn from. */
export default function ChatMessage({ message, onRetry, onNavigate }) {
  const mine = message.role === 'user'
  return (
    <li className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] whitespace-pre-line rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
          mine ? 'bg-[#0d5c52] text-white' : message.error ? 'border border-red-200 bg-red-50 text-red-800' : 'bg-muted text-foreground'
        }`}
      >
        {message.content}
        {message.error && message.retry && (
          <button type="button" onClick={() => onRetry(message.retry)} className="mt-2 block font-semibold underline underline-offset-2">
            Try again
          </button>
        )}
        {message.sources?.length > 0 && (
          <div className="mt-2.5 border-t border-border pt-2 text-xs text-muted-foreground">
            Learn more:{' '}
            {message.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && ' · '}
                <Link to={s.url} onClick={onNavigate} className="font-medium text-primary underline-offset-2 hover:underline">
                  {s.title}
                </Link>
              </span>
            ))}
          </div>
        )}
      </div>
    </li>
  )
}
