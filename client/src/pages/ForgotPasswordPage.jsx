import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import OtpInput from '../components/auth/OtpInput.jsx'
import { Field, PasswordInput, control } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { useResendCooldown } from '../hooks/useResendCooldown.js'
import { PASSWORD_HINT, validateEmail, validateNewPassword } from '../lib/authValidation.js'
import { forgotPassword, resetPassword, verifyOtp } from '../services/api.js'

const RESEND_SECONDS = 60
const backToLogin = <Link to="/login" className="font-semibold text-primary hover:underline">Back to log in</Link>

/** Development only: with no SMTP configured the API returns the code so the flow can be tried without email. */
function DevOtp({ code, hint }) {
  return (
    <div className="rounded-sm border border-dashed border-primary/50 bg-accent p-4 text-sm leading-6 text-ink">
      <p className="font-semibold">Development mode</p>
      {code && <p className="text-muted-foreground">No email server is configured, so here is your code: <strong className="tracking-widest text-ink">{code}</strong></p>}
      {hint && <p className="text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Forgot password in three steps on one page: email → 6-digit code from the email → new password. */
export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email') // 'email' | 'code' | 'password'
  const [email, setEmail] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [devHint, setDevHint] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [resent, setResent] = useState(false)
  const cooldown = useResendCooldown()

  const sendCode = async (address) => {
    const res = await forgotPassword({ email: address })
    setDevOtp(res.devOtp ?? '')
    setDevHint(res.devHint ?? '')
    cooldown.start(RESEND_SECONDS)
  }

  const emailForm = useAuthForm({
    initial: { email: '' },
    validators: { email: validateEmail },
    onSubmit: async (v) => {
      const address = v.email.trim()
      await sendCode(address)
      setEmail(address)
      setStep('code')
    },
  })

  const codeForm = useAuthForm({
    initial: { otp: '' },
    validators: { otp: (v) => (/^\d{6}$/.test(v) ? '' : 'Enter the 6-digit code from your email.') },
    onSubmit: async (v) => {
      const res = await verifyOtp({ email, otp: v.otp })
      setResetToken(res.resetToken)
      setStep('password')
    },
  })

  const passwordForm = useAuthForm({
    initial: { password: '', confirm: '' },
    validators: {
      password: validateNewPassword,
      confirm: (v, all) => (v === all.password ? '' : 'Passwords do not match.'),
    },
    onSubmit: async (v) => {
      await resetPassword({ token: resetToken, password: v.password }) // the API's session is deliberately not kept: log in with the new password
      navigate('/login', { replace: true, state: { notice: 'Password updated. Please log in.', email } })
    },
  })

  const resend = async () => {
    if (cooldown.remaining > 0) return
    setResent(false)
    try {
      await sendCode(email)
      codeForm.setField('otp')({ target: { value: '' } })
      setResent(true)
    } catch (err) {
      codeForm.setFormError(err.message)
    }
  }

  if (step === 'password') {
    const { values, errors, setField } = passwordForm
    return (
      <AuthCard eyebrow="Step 3 of 3" title="Choose a new password" intro="Code verified. Pick something you haven’t used elsewhere." footer={backToLogin}>
        <form onSubmit={passwordForm.handleSubmit} noValidate className="space-y-5">
          <FormError message={passwordForm.formError} />
          {passwordForm.formError && /expired|invalid/i.test(passwordForm.formError) && (
            <p className="text-sm"><button type="button" onClick={() => { setStep('email'); setResetToken('') }} className="font-semibold text-primary hover:underline">Start again</button></p>
          )}
          <Field label="New password" error={errors.password} hint={PASSWORD_HINT}>
            {(p) => <PasswordInput {...p} autoComplete="new-password" autoFocus value={values.password} onChange={setField('password')} />}
          </Field>
          <Field label="Confirm new password" error={errors.confirm}>
            {(p) => <PasswordInput {...p} autoComplete="new-password" value={values.confirm} onChange={setField('confirm')} />}
          </Field>
          <Button type="submit" className="w-full" disabled={passwordForm.submitting}>{passwordForm.submitting ? 'Saving…' : 'Update password'}</Button>
        </form>
      </AuthCard>
    )
  }

  if (step === 'code') {
    const { values, errors } = codeForm
    return (
      <AuthCard eyebrow="Step 2 of 3" title="Enter your code" intro={`If an account exists for ${email}, we’ve emailed a 6-digit code. It expires in 10 minutes.`}
        footer={<>Wrong email? <button type="button" onClick={() => { setStep('email'); setDevOtp(''); setDevHint(''); setResent(false) }} className="font-semibold text-primary hover:underline">Change it</button></>}>
        <form onSubmit={codeForm.handleSubmit} noValidate className="space-y-5">
          <FormError message={codeForm.formError} />
          {resent && !codeForm.formError && <p role="status" className="rounded-sm border border-primary/30 bg-accent px-4 py-3 text-sm font-medium text-ink">A new code is on its way.</p>}
          {(devOtp || devHint) && <DevOtp code={devOtp} hint={devHint} />}
          <Field label="Verification code" error={errors.otp}>
            {(p) => <OtpInput {...p} value={values.otp} disabled={codeForm.submitting} onChange={(v) => codeForm.setField('otp')({ target: { value: v } })} />}
          </Field>
          <Button type="submit" className="w-full" disabled={codeForm.submitting || values.otp.length < 6}>{codeForm.submitting ? 'Verifying…' : 'Verify code'}</Button>
          <p className="text-center text-sm text-muted-foreground">
            Didn’t get it? Check your spam folder or{' '}
            {cooldown.remaining > 0
              ? <span>resend in {cooldown.remaining}s</span>
              : <button type="button" onClick={resend} className="font-semibold text-primary hover:underline">resend the code</button>}
          </p>
        </form>
      </AuthCard>
    )
  }

  return (
    <AuthCard eyebrow="Step 1 of 3" title="Forgot your password?" intro="Enter your email and we’ll send you a 6-digit code to reset it."
      footer={<>Remembered it? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link></>}>
      <form onSubmit={emailForm.handleSubmit} noValidate className="space-y-5">
        <FormError message={emailForm.formError} />
        <Field label="Email" error={emailForm.errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" autoFocus className={control} value={emailForm.values.email} onChange={emailForm.setField('email')} />}
        </Field>
        <Button type="submit" className="w-full" disabled={emailForm.submitting}>{emailForm.submitting ? 'Sending…' : 'Send code'}</Button>
      </form>
    </AuthCard>
  )
}
