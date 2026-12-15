import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import { Field, PasswordInput, control } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { PASSWORD_HINT, validateEmail, validateName, validateNewPassword } from '../lib/authValidation.js'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const next = useSearchParams()[0].get('next')
  const form = useAuthForm({
    initial: { name: '', email: '', password: '', confirm: '' },
    validators: {
      name: validateName,
      email: validateEmail,
      password: validateNewPassword,
      confirm: (v, all) => (v === all.password ? '' : 'Passwords do not match.'),
    },
    onSubmit: async (v) => {
      const res = await signup({ name: v.name.trim(), email: v.email.trim(), password: v.password })
      // No session yet: the account is unverified. Next step is the 6-digit code that was just emailed.
      navigate(next ? `/verify-email?next=${encodeURIComponent(next)}` : '/verify-email', {
        replace: true,
        state: { email: res.email, emailSent: res.emailSent, devOtp: res.devOtp, devHint: res.devHint },
      })
    },
  })
  const { values, errors, setField } = form

  return (
    <AuthCard
      eyebrow="Get started"
      title="Create your account"
      intro="One account for your enquiries and projects with HA Technologies."
      footer={<>Already have an account? <Link to={next ? `/login?next=${encodeURIComponent(next)}` : '/login'} className="font-semibold text-primary hover:underline">Log in</Link></>}
    >
      <form onSubmit={form.handleSubmit} noValidate className="space-y-5">
        <FormError message={form.formError} />
        <Field label="Full name" error={errors.name}>
          {(p) => <input {...p} autoComplete="name" className={control} value={values.name} onChange={setField('name')} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" className={control} value={values.email} onChange={setField('email')} />}
        </Field>
        <Field label="Password" error={errors.password} hint={PASSWORD_HINT}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={values.password} onChange={setField('password')} />}
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={values.confirm} onChange={setField('confirm')} />}
        </Field>
        <Button type="submit" className="w-full" disabled={form.submitting}>{form.submitting ? 'Creating account…' : 'Create account'}</Button>
      </form>
    </AuthCard>
  )
}
