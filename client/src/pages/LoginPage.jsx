import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import { Field, PasswordInput, control } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { validateEmail } from '../lib/authValidation.js'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const next = useSearchParams()[0].get('next')
  const { notice, email: knownEmail } = useLocation().state ?? {}
  const form = useAuthForm({
    initial: { email: knownEmail ?? '', password: '' },
    validators: { email: validateEmail, password: (v) => (v ? '' : 'Enter your password.') },
    onSubmit: async (v) => {
      const email = v.email.trim()
      try {
        await login({ email, password: v.password }) // <GuestOnly> redirects once signed in
      } catch (err) {
        // Right password but the email was never confirmed: continue at the code step (it sends a fresh code).
        if (err.code !== 'EMAIL_NOT_VERIFIED') throw err
        navigate(next ? `/verify-email?next=${encodeURIComponent(next)}` : '/verify-email', { state: { email, fromLogin: true } })
      }
    },
  })
  const { values, errors, setField } = form

  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Log in to your account"
      footer={<>New to HA Technologies? <Link to={next ? `/signup?next=${encodeURIComponent(next)}` : '/signup'} className="font-semibold text-primary hover:underline">Create an account</Link></>}
    >
      <form onSubmit={form.handleSubmit} noValidate className="space-y-5">
        {notice && !form.formError && (
          <p role="status" className="rounded-sm border border-primary/30 bg-accent px-4 py-3 text-sm font-medium text-ink">{notice}</p>
        )}
        <FormError message={form.formError} />
        <Field label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" className={control} value={values.email} onChange={setField('email')} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(p) => <PasswordInput {...p} autoComplete="current-password" value={values.password} onChange={setField('password')} />}
        </Field>
        <div className="text-right text-sm"><Link to="/forgot-password" className="font-semibold text-primary hover:underline">Forgot your password?</Link></div>
        <Button type="submit" className="w-full" disabled={form.submitting}>{form.submitting ? 'Logging in…' : 'Log in'}</Button>
      </form>
    </AuthCard>
  )
}
