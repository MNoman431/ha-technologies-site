import { useEnquiryForm } from '../../hooks/useEnquiryForm.js'
import {
  allServices, budgets, currencies, formSteps, industryOptions, priorities, questionsFor, serviceGroups, startOptions,
} from '../../data/formData.js'
import Button from '../ui/Button.jsx'
import { site } from '../../data/siteData.js'
import Icon from '../ui/Icon.jsx'

const control =
  'w-full rounded-sm border border-border bg-white px-4 py-3 text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25'

function Chip({ active, icon, children, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-[10px] text-[13px] font-semibold leading-5 transition ${active ? 'border-primary bg-primary text-white' : 'border-border bg-white text-foreground hover:border-primary'}`}
    >
      {icon && <Icon name={icon} size={15} />}{children}
    </button>
  )
}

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

function Select({ id, value, onChange, options, placeholder }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={control}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  )
}

function ServicesStep({ f }) {
  return (
    <fieldset>
      <legend className="font-display text-lg font-semibold text-ink">Which services do you need?</legend>
      <p className="mt-1 text-[12.5px] leading-[22px] text-muted-foreground">Tap all that apply. We’ll ask only what matters for your choices.</p>
      <div className="mt-[14px] space-y-2.5">
        {serviceGroups.map((g) => (
          <div key={g.group} className="grid gap-x-0 gap-y-1 sm:grid-cols-[72px_1fr]">
            <span className="self-start border-t border-dashed border-border pt-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:mr-[10px]">{g.group}</span>
            <div className="flex flex-wrap gap-x-2 gap-y-[7px]">
              {g.items.map((s) => (
                <Chip key={s.id} icon={s.icon} active={f.values.services.includes(s.id)} onClick={() => f.toggleService(s.id)}>{s.label}</Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs font-semibold leading-[21px] text-muted-foreground" role={f.errors.services ? 'alert' : undefined}>
        {f.errors.services ?? (f.values.services.length ? `${f.values.services.length} selected` : 'Pick at least one to continue')}
      </p>
    </fieldset>
  )
}

function GoalsStep({ f }) {
  const { values, errors, setField, toggleAnswer } = f
  const selected = allServices.filter((s) => values.services.includes(s.id))
  return (
    <div className="space-y-6">
      <h3 className="font-display text-xl font-medium text-ink">A few questions about your project.</h3>

      {selected.map((s) => (
        <fieldset key={s.id} className="space-y-4 rounded-sm border border-border border-l-[3px] border-l-primary bg-muted p-4">
          <legend className="sr-only">{s.label}</legend>
          <p className="flex items-center gap-2 font-display font-semibold text-primary"><Icon name={s.icon} size={17} />{s.label}</p>
          {questionsFor(s.id).map((q) => {
            const key = `${s.id}.${q.id}`
            return (
              <div key={key}>
                <p className="text-sm font-semibold text-ink">{q.label} <span className="ml-1 text-xs font-normal text-muted-foreground">Choose all that apply</span></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {q.options.map((o) => (
                    <Chip key={o} active={(values.answers[key] ?? []).includes(o)} onClick={() => toggleAnswer(key, o)}>{o}</Chip>
                  ))}
                </div>
              </div>
            )
          })}
        </fieldset>
      ))}

      <Field id="priority" label="What should this achieve first? *" error={errors.priority}>
        <Select id="priority" value={values.priority} onChange={(v) => setField('priority', v)} options={priorities} placeholder="Choose a priority" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="location" label="Target city or country *" error={errors.location}>
          <input id="location" className={control} placeholder="e.g. Islamabad, all of Pakistan or UAE" value={values.location} onChange={(e) => setField('location', e.target.value)} />
        </Field>
        <Field id="industry" label="Industry" optional>
          <Select id="industry" value={values.industry} onChange={(v) => setField('industry', v)} options={industryOptions} placeholder="Choose your industry" />
        </Field>
      </div>
      <Field id="about" label="About your business and current setup *" error={errors.about}>
        <textarea id="about" rows={4} maxLength={5000} className={control} placeholder="What you sell, who buys it and what has or has not worked so far." value={values.about} onChange={(e) => setField('about', e.target.value)} />
        <p className="mt-1 text-right text-xs text-muted-foreground">{values.about.length} / 5,000</p>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="budget" className="text-sm font-semibold text-ink">Budget range</label>
            <div role="group" aria-label="Currency" className="flex rounded-full bg-muted p-0.5 text-xs font-semibold">
              {currencies.map((c) => (
                <button key={c} type="button" aria-pressed={values.currency === c} onClick={() => setField('currency', c)}
                  className={`rounded-full px-2.5 py-1 ${values.currency === c ? 'bg-primary text-white' : 'text-muted-foreground'}`}>{c}</button>
              ))}
            </div>
          </div>
          <Select id="budget" value={values.budget} onChange={(v) => setField('budget', v)} options={budgets} />
        </div>
        <Field id="start" label="When would you like to start?">
          <Select id="start" value={values.start} onChange={(v) => setField('start', v)} options={startOptions} />
        </Field>
      </div>
      <Field id="link" label="Website or reference link" optional>
        <input id="link" type="url" className={control} placeholder="https://" value={values.link} onChange={(e) => setField('link', e.target.value)} />
      </Field>
    </div>
  )
}

function ContactStep({ f }) {
  const { values, errors, setField } = f
  return (
    <div className="space-y-5">
      <h3 className="font-display text-xl font-medium text-ink">How can we reach you?</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Full name *" error={errors.name}>
          <input id="name" autoComplete="name" className={control} value={values.name} onChange={(e) => setField('name', e.target.value)} />
        </Field>
        <Field id="email" label="Email *" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className={control} value={values.email} onChange={(e) => setField('email', e.target.value)} />
        </Field>
        <Field id="phone" label="Phone / WhatsApp" optional>
          <input id="phone" type="tel" autoComplete="tel" className={control} value={values.phone} onChange={(e) => setField('phone', e.target.value)} />
        </Field>
        <Field id="company" label="Company" optional>
          <input id="company" autoComplete="organization" className={control} value={values.company} onChange={(e) => setField('company', e.target.value)} />
        </Field>
      </div>
    </div>
  )
}

function ReviewStep({ f }) {
  const { values } = f
  const labels = allServices.filter((s) => values.services.includes(s.id)).map((s) => s.label).join(', ')
  const rows = [
    ['Services', labels], ['Priority', values.priority], ['Location', values.location], ['Industry', values.industry],
    ['Budget', `${values.currency} · ${values.budget}`], ['Start', values.start],
    ['Name', values.name], ['Email', values.email], ['Phone', values.phone], ['Company', values.company],
  ].filter(([, v]) => v)
  return (
    <div>
      <h3 className="font-display text-xl font-medium text-ink">Review your brief.</h3>
      <dl className="mt-5 divide-y divide-border border-y border-border text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd className="text-ink">{v}</dd></div>
        ))}
      </dl>
      {values.about && <p className="mt-4 text-sm leading-6 text-muted-foreground">{values.about}</p>}
    </div>
  )
}

const nextSteps = [
  'A consultant reads your brief and prepares questions for you.',
  'We reply within one working day.',
  'We set up a short discovery call at a time that suits you.',
]

/** Shown once the brief is saved: confirmation, what happens next, and a way to talk to someone right away. */
function ThankYou({ result, onReset }) {
  return (
    <div className="rounded-md border border-border border-t-[3px] border-t-primary bg-white p-6 shadow-pop md:p-9" role="status" aria-live="polite">
      <div className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent text-primary"><Icon name="check" size={24} /></span>
        <h3 className="mt-5 font-display text-2xl font-medium text-ink">Thanks for getting in touch.</h3>
        <p className="mt-2 text-muted-foreground">Your brief is with our team.</p>
        {result?.reference && (
          <p className="mt-3 text-sm text-muted-foreground">Your reference: <strong className="font-semibold tracking-wide text-ink">{result.reference}</strong></p>
        )}
        {result?.email && (
          <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {result.confirmationEmailSent
              ? <>We’ve emailed a confirmation to <span className="font-medium text-ink">{result.email}</span>.</>
              : 'Your brief is saved. We couldn’t send the confirmation email, but our team has your details.'}
          </p>
        )}
      </div>

      <div className="mt-7 border-t border-border pt-6">
        <p className="text-sm font-semibold text-ink">What happens next</p>
        <ol className="mt-3 space-y-3">
          {nextSteps.map((s, i) => (
            <li key={s} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-7 rounded-sm border border-border bg-muted p-5 text-center">
        <p className="font-display text-base font-semibold text-ink">Prefer to talk now?</p>
        <p className="mt-1 text-sm text-muted-foreground">Call us and a consultant will pick up your brief.</p>
        <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button as="a" href={site.phoneHref} arrow={false}><Icon name="phone" size={16} />{site.phone}</Button>
          <a href={`mailto:${site.email}?subject=${encodeURIComponent(`My brief ${result?.reference ?? ''}`.trim())}`} className="text-sm font-semibold text-primary hover:underline">{site.email}</a>
        </div>
      </div>

      <div className="mt-6 text-center">
        <button type="button" onClick={onReset} className="text-sm font-semibold text-primary hover:underline">Send another enquiry</button>
      </div>
    </div>
  )
}

export default function EnquiryForm() {
  const f = useEnquiryForm()
  const { step, status } = f
  const last = step === formSteps.length - 1

  if (status === 'success') return <ThankYou result={f.result} onReset={f.reset} />

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); last ? f.submit() : f.next() }}
      noValidate
      aria-label="Project enquiry"
      className="relative rounded-md border border-border bg-white p-6 shadow-pop md:p-7"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow !mb-2 text-primary">Your next move</p>
          <h3 className="font-display text-[22px] font-normal leading-[27.5px] text-ink">Let’s make it happen.</h3>
          <p className="mt-1 text-[12.5px] leading-[22px] text-muted-foreground">A tailored consultation. No obligation.</p>
        </div>
        <p className="font-display text-[34px] font-bold text-primary" aria-live="polite">
          {String(step + 1).padStart(2, '0')}<span className="text-sm font-bold">/04</span>
        </p>
      </div>

      <ol className="mt-5 grid grid-cols-4 gap-3" aria-label="Progress">
        {formSteps.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined}>
            <span className={`block h-[3px] rounded-full ${i <= step ? 'bg-primary' : 'bg-border'}`} />
            <span className={`mt-2 block text-[11px] font-medium ${i <= step ? 'text-primary' : 'text-muted-foreground'}`}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        {step === 0 && <ServicesStep f={f} />}
        {step === 1 && <GoalsStep f={f} />}
        {step === 2 && <ContactStep f={f} />}
        {step === 3 && <ReviewStep f={f} />}
      </div>

      {/* Honeypot: invisible and unreachable for people; bots tend to fill every field. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input type="text" name="botcheck" tabIndex={-1} autoComplete="off" value={f.values.botcheck} onChange={(e) => f.setField('botcheck', e.target.value)} /></label>
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <div className="flex gap-3">
          {step > 0 && <Button variant="ghost" arrow={false} onClick={f.back} className="px-5">Back</Button>}
          <Button type="submit" arrow={false} disabled={(step === 0 && f.values.services.length === 0) || status === 'submitting'} className="flex-1">
            {status === 'submitting' ? 'Sending…' : last ? 'Send my brief' : 'Explore my next step'}
            <Icon name="arrow" size={16} />
          </Button>
        </div>
        {status === 'error' && <p role="alert" className="mt-3 text-center text-sm text-red-600">{f.message || 'Something went wrong. Please try again.'}</p>}
        <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <Icon name="shield" size={14} />Direct to our team. Your details stay private.
        </p>
      </div>
    </form>
  )
}
