import { useRef } from 'react'

const LENGTH = 6

/**
 * Six single-digit boxes behaving as one field: typing advances, Backspace goes back, arrows move,
 * and pasting a whole code fills every box. `value` is the digits typed so far (a string of up to 6).
 * The first box takes `id`/aria props from <Field> so its label and error are announced.
 */
export default function OtpInput({ value, onChange, disabled, ...aria }) {
  const refs = useRef([])
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '')
  const focus = (i) => refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus()

  const put = (i, char) => {
    const next = digits.slice()
    next[i] = char
    onChange(next.join('').slice(0, LENGTH))
  }

  const onInput = (i, e) => {
    const typed = e.target.value.replace(/\D/g, '')
    if (!typed) return put(i, '')
    if (typed.length > 1) return fill(i, typed) // autofill / fast typing delivered several digits at once
    put(i, typed)
    focus(i + 1)
  }

  const fill = (start, text) => {
    const next = digits.slice()
    for (let k = 0; k < text.length && start + k < LENGTH; k++) next[start + k] = text[k]
    onChange(next.join(''))
    focus(Math.min(start + text.length, LENGTH - 1))
  }

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i]) { e.preventDefault(); put(Math.max(0, i - 1), ''); focus(i - 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focus(i - 1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); focus(i + 1) }
  }

  const onPaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!text) return
    e.preventDefault()
    onChange(text)
    focus(text.length >= LENGTH ? LENGTH - 1 : text.length)
  }

  return (
    <div className="flex gap-2 sm:gap-3" role="group" aria-label="6-digit verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          {...(i === 0 ? aria : {})}
          value={d}
          onChange={(e) => onInput(i, e)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={LENGTH}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          disabled={disabled}
          aria-label={`Digit ${i + 1} of ${LENGTH}`}
          className="h-12 min-w-0 flex-1 rounded-sm border border-border bg-white text-center text-xl font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-60 sm:h-14"
        />
      ))}
    </div>
  )
}
