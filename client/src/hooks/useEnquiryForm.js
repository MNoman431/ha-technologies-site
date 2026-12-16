import { useState } from 'react'
import { ApiError, submitInquiry } from '../services/api.js'
import { formSteps } from '../data/formData.js'

const INITIAL = {
  services: [],
  answers: {}, // { `${serviceId}.${questionId}`: string[] }
  priority: '', location: '', industry: '', about: '',
  currency: 'PKR', budget: 'To be discussed', start: 'Flexible / to be discussed', link: '',
  name: '', email: '', phone: '', company: '',
  botcheck: '', // honeypot: hidden from people, filled by bots; the server drops those submissions
}

// Which wizard step shows each server-validated field, so a 422 can take the visitor back to the right place.
const FIELD_STEP = {
  services: 0,
  priority: 1, location: 1, industry: 1, about: 1, budget: 1, start: 1, link: 1,
  name: 2, email: 2, phone: 2, company: 2,
}

const VALIDATORS = [
  (v) => (v.services.length ? {} : { services: 'Pick at least one to continue' }),
  (v) => ({
    ...(v.priority ? {} : { priority: 'Choose a priority.' }),
    ...(v.location.trim() ? {} : { location: 'Tell us where you operate.' }),
    ...(v.about.trim() ? {} : { about: 'A short description helps us prepare.' }),
  }),
  (v) => ({
    ...(v.name.trim() ? {} : { name: 'Please enter your name.' }),
    ...(/^\S+@\S+\.\S+$/.test(v.email) ? {} : { email: 'Please enter a valid email.' }),
  }),
  () => ({}),
]

/** State machine for the 4-step enquiry form (Services → Goals → Contact → Review). */
export function useEnquiryForm() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [message, setMessage] = useState('') // what to tell the visitor when status is 'error'
  const [result, setResult] = useState(null) // { reference, confirmationEmailSent, email } once saved

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const toggleService = (id) => {
    setValues((v) => ({ ...v, services: v.services.includes(id) ? v.services.filter((s) => s !== id) : [...v.services, id] }))
    setErrors({})
  }

  const toggleAnswer = (key, option) =>
    setValues((v) => {
      const current = v.answers[key] ?? []
      const next = current.includes(option) ? current.filter((o) => o !== option) : [...current, option]
      return { ...v, answers: { ...v.answers, [key]: next } }
    })

  const clearError = () => { if (status === 'error') { setStatus('idle'); setMessage('') } }

  const next = () => {
    clearError()
    const found = VALIDATORS[step](values)
    setErrors(found)
    if (Object.keys(found).length === 0) setStep((s) => Math.min(s + 1, formSteps.length - 1))
  }
  const back = () => { clearError(); setErrors({}); setStep((s) => Math.max(s - 1, 0)) }

  const submit = async () => {
    if (status === 'submitting') return // a double click must not create two leads
    setStatus('submitting')
    setMessage('')
    try {
      const reply = await submitInquiry(values)
      setResult({ reference: reply.reference, confirmationEmailSent: reply.confirmationEmailSent, email: values.email.trim() })
      setStatus('success')
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.fields) {
        // The server found something the browser checks did not: show it where it belongs.
        setErrors(err.fields)
        setStep(Math.min(...Object.keys(err.fields).map((k) => FIELD_STEP[k] ?? formSteps.length - 1)))
      }
      setMessage(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  const reset = () => { setValues(INITIAL); setStep(0); setStatus('idle'); setErrors({}); setMessage(''); setResult(null) }

  return { step, values, errors, status, message, result, setField, toggleService, toggleAnswer, next, back, submit, reset }
}
