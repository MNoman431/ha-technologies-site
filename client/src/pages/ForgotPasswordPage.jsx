import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import { Field, control } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { validateEmail } from '../lib/authValidation.js'
import { forgotPassword } from '../services/api.js'

/** In development (no SMTP) the API returns the reset link; show it as a clearly-labelled shortcut. */
function DevResetLink({ link }) {
  let to
  try { const u = new URL(link); to = u.pathname + u.search } catch { return null }
  return (
    <div className="mt-6 rounded-sm border border-dashed border-primary/50 bg-accent p-4 text-sm leading-6 text-ink">
      <p className="font-semibold">Development mode</p>
      <p className="text-muted-foreground">No email server is configured, so here is your reset link:</p>
      <Link to={to} className="mt-2 inline-block break-all font-semibold text-primary hover:underline">Open the reset page</Link>
    </div>
  )
}

export default function ForgotPasswordPage() {
  const [result, setResult] = useState(null)
  const form = useAuthForm({
    initial: { email: '' },
    validators: { email: validateEmail },
    onSubmit: async (v) => setResult(await forgotPassword({ email: v.email.trim() })),
  })

  if (result) {
    return (
      <AuthCard eyebrow="Check your inbox" title="Reset link sent" intro={result.message}
        footer={<Link to="/login" className="font-semibold text-primary hover:underline">Back to log in</Link>}>
        <p className="text-[15px] leading-7 text-muted-foreground">The link works for a limited time and can be used once. Nothing arrived? Check your spam folder, or try again in a few minutes.</p>
        {result.devResetLink && <DevResetLink link={result.devResetLink} />}
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Account help" title="Forgot your password?" intro="Enter your email and we’ll send you a link to choose a new one."
      footer={<>Remembered it? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link></>}>
      <form onSubmit={form.handleSubmit} noValidate className="space-y-5">
        <FormError message={form.formError} />
        <Field label="Email" error={form.errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" className={control} value={form.values.email} onChange={form.setField('email')} />}
        </Field>
        <Button type="submit" className="w-full" disabled={form.submitting}>{form.submitting ? 'Sending…' : 'Send reset link'}</Button>
      </form>
    </AuthCard>
  )
}
