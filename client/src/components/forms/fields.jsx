import { useId, useState } from 'react'
import Icon from '../ui/Icon.jsx'

/** Shared input styling for every form on the site. */
export const control =
  'w-full rounded-sm border border-border bg-white px-4 py-3 text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25'

/** Label + control + error. `children` is a render function receiving the ids to wire up. */
export function Field({ label, optional, error, hint, children }) {
  const id = useId()
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink">
        {label} {optional && <span className="ml-1 text-xs font-normal text-muted-foreground">Optional</span>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

/** Text input with a show/hide toggle for passwords. */
export function PasswordInput(props) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={shown ? 'text' : 'password'} className={`${control} pr-20`} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        className="absolute inset-y-0 right-0 px-4 text-xs font-semibold uppercase tracking-wide text-primary hover:underline"
      >
        {shown ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
