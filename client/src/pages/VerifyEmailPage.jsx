import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AuthCard, { FormError } from '../components/auth/AuthCard.jsx'
import DevOtp from '../components/auth/DevOtp.jsx'
import OtpInput from '../components/auth/OtpInput.jsx'
import { Field } from '../components/forms/fields.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuthForm } from '../hooks/useAuthForm.js'
import { useResendCooldown } from '../hooks/useResendCooldown.js'
import { resendVerification, verifyEmail } from '../services/api.js'

const RESEND_SECONDS = 60

/**
 * Sign-up step 2: confirm the email with the 6-digit code. Reached from /signup (a code was just emailed) or from
 * /login when the account is still unverified (then a fresh code is requested on arrival).
 * On success the account is active and they go to /login to sign in normally.
 */
export default function VerifyEmailPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const next = useSearchParams()[0].get('next')
  const email = state?.email
  const [devOtp, setDevOtp] = useState(state?.devOtp ?? '')
  const [devHint, setDevHint] = useState(state?.devHint ?? '')
  const [notice, setNotice] = useState(state?.emailSent === false ? 'We couldn’t send the email just now. Use “resend the code” in a moment.' : '')
  const cooldown = useResendCooldown()
  const requested = useRef(false)

  const requestCode = async () => {
    const res = await resendVerification({ email })
    setDevOtp(res.devOtp ?? '')
    setDevHint(res.devHint ?? '')
    cooldown.start(RESEND_SECONDS)
  }

  // Arriving from a failed login: the first code may be long gone, so send a new one.
  useEffect(() => {
    if (!email) return
    if (state?.fromLogin && !requested.current) {
      requested.current = true
      requestCode().then(() => setNotice('Please verify your email to continue. Enter the code we emailed you, or resend it below.')).catch((err) => setNotice(err.message))
    } else if (!state?.fromLogin && state?.emailSent !== false && !requested.current) {
      requested.current = true
      cooldown.start(RESEND_SECONDS) // the sign-up request just sent one
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const form = useAuthForm({
    initial: { otp: '' },
    validators: { otp: (v) => (/^\d{6}$/.test(v) ? '' : 'Enter the 6-digit code from your email.') },
    onSubmit: async (v) => {
      await verifyEmail({ email, otp: v.otp })
      navigate(next ? `/login?next=${encodeURIComponent(next)}` : '/login', { replace: true, state: { notice: 'Email verified. Your account is active, please log in.', email } })
    },
  })

  if (!email) return <Navigate to="/signup" replace />

  const resend = async () => {
    if (cooldown.remaining > 0) return
    setNotice('')
    try {
      await requestCode()
      form.setField('otp')({ target: { value: '' } })
      setNotice('A new code is on its way.')
    } catch (err) {
      form.setFormError(err.message)
    }
  }

  return (
    <AuthCard
      eyebrow="Verify your email"
      title="Enter your code"
      intro={`We’ve emailed a 6-digit code to ${email}. It expires in 10 minutes.`}
      footer={<>Wrong email? <Link to={next ? `/signup?next=${encodeURIComponent(next)}` : '/signup'} className="font-semibold text-primary hover:underline">Start again</Link></>}
    >
      <form onSubmit={form.handleSubmit} noValidate className="space-y-5">
        <FormError message={form.formError} />
        {notice && !form.formError && <p role="status" className="rounded-sm border border-primary/30 bg-accent px-4 py-3 text-sm font-medium text-ink">{notice}</p>}
        {(devOtp || devHint) && <DevOtp code={devOtp} hint={devHint} />}
        <Field label="Verification code" error={form.errors.otp}>
          {(p) => <OtpInput {...p} value={form.values.otp} disabled={form.submitting} onChange={(v) => form.setField('otp')({ target: { value: v } })} />}
        </Field>
        <Button type="submit" className="w-full" disabled={form.submitting || form.values.otp.length < 6}>{form.submitting ? 'Verifying…' : 'Verify email'}</Button>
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
