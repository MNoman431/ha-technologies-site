import { careersPage } from '../../data/pagesData.js'
import { useCareerForm } from '../../hooks/useCareerForm.js'
import Button from '../ui/Button.jsx'

const control =
  'w-full rounded-sm border border-border bg-white px-4 py-3 text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25'

function Field({ id, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink">
        {label} {optional && <span className="ml-1 text-xs font-normal text-muted-foreground">Optional</span>}
      </label>
      {children}
      {error && <p role="alert" className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

/** CV-link application form (no file uploads, per the live site's guidance). */
export default function CareerForm() {
  const { values, errors, status, setField, submit, reset } = useCareerForm()

  if (status === 'success') {
    return (
      <div role="status" className="rounded-sm border border-border bg-white p-8 shadow-card">
        <h3 className="text-2xl font-medium text-ink">Application received.</h3>
        <p className="mt-3 leading-7 text-muted-foreground">Thank you. Our team will contact you if there is a suitable opportunity.</p>
        <Button className="mt-6" arrow={false} onClick={reset}>Send another</Button>
      </div>
    )
  }

  const text = (name, props = {}) => ({
    id: name, className: control, value: values[name], onChange: (e) => setField(name, e.target.value), ...props,
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-sm border border-border bg-white p-6 shadow-card sm:p-8" aria-labelledby="application-title">
      <h3 id="application-title" className="font-display text-lg font-semibold text-ink">Your application</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name *" error={errors.name}><input {...text('name', { autoComplete: 'name' })} /></Field>
        <Field id="email" label="Email *" error={errors.email}><input {...text('email', { type: 'email', autoComplete: 'email' })} /></Field>
        <Field id="phone" label="Phone" optional><input {...text('phone', { type: 'tel', autoComplete: 'tel' })} /></Field>
        <Field id="discipline" label="Discipline *" error={errors.discipline}>
          <select {...text('discipline')}>
            <option value="">Choose a discipline</option>
            {careersPage.disciplines.items.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
      </div>
      <Field id="link" label="CV or portfolio link *" error={errors.link}>
        <input {...text('link', { type: 'url', placeholder: 'https://' })} />
      </Field>
      <Field id="message" label="About your experience" optional>
        <textarea {...text('message', { rows: 4, maxLength: 3000, placeholder: 'The work you are proud of and what you would like to do here.' })} />
      </Field>
      <p className="text-sm leading-6 text-muted-foreground">{careersPage.application.privacy}</p>
      {status === 'error' && <p role="alert" className="text-sm text-red-600">Something went wrong. Please try again.</p>}
      <Button type="submit" disabled={status === 'submitting'}>{status === 'submitting' ? 'Sending…' : 'Submit application'}</Button>
    </form>
  )
}
