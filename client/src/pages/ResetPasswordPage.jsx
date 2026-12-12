import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import { Field, PasswordInput } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { PASSWORD_HINT, validateNewPassword } from '../lib/authValidation.js'
import { resetPassword } from '../services/api.js'

export default function ResetPasswordPage() {
  const token = useSearchParams()[0].get('token') ?? ''
  const { adoptSession } = useAuth()
  const navigate = useNavigate()
  const form = useAuthForm({
    initial: { password: '', confirm: '' },
    validators: {
      password: validateNewPassword,
      confirm: (v, all) => (v === all.password ? '' : 'Passwords do not match.'),
    },
    onSubmit: async (v) => {
      adoptSession(await resetPassword({ token, password: v.password })) // the API signs you in with the new password
      navigate('/account', { replace: true })
    },
  })

  if (!token) {
    return (
      <AuthCard eyebrow="Account help" title="This reset link isn’t valid" intro="The link is missing its token. Request a new one and use the link from the newest email."
        footer={<Link to="/login" className="font-semibold text-primary hover:underline">Back to log in</Link>}>
        <Button as={Link} to="/forgot-password" arrow={false}>Request a new link</Button>
      </AuthCard>
    )
  }

  const { values, errors, setField } = form
  return (
    <AuthCard eyebrow="Account help" title="Choose a new password" intro="Pick something you haven’t used elsewhere."
      footer={<Link to="/login" className="font-semibold text-primary hover:underline">Back to log in</Link>}>
      <form onSubmit={form.handleSubmit} noValidate className="space-y-5">
        <FormError message={form.formError} />
        {form.formError && /expired|invalid/i.test(form.formError) && (
          <p className="text-sm"><Link to="/forgot-password" className="font-semibold text-primary hover:underline">Request a new reset link</Link></p>
        )}
        <Field label="New password" error={errors.password} hint={PASSWORD_HINT}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={values.password} onChange={setField('password')} />}
        </Field>
        <Field label="Confirm new password" error={errors.confirm}>
          {(p) => <PasswordInput {...p} autoComplete="new-password" value={values.confirm} onChange={setField('confirm')} />}
        </Field>
        <Button type="submit" className="w-full" disabled={form.submitting}>{form.submitting ? 'Saving…' : 'Update password'}</Button>
      </form>
    </AuthCard>
  )
}
