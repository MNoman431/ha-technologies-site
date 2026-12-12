import { useState } from 'react'
import { submitInquiry } from '../services/api.js'
import { formSteps } from '../data/formData.js'

const INITIAL = {
  services: [],
  answers: {}, // { `${serviceId}.${questionId}`: string[] }
  priority: '', location: '', industry: '', about: '',
  currency: 'PKR', budget: 'To be discussed', start: 'Flexible / to be discussed', link: '',
  name: '', email: '', phone: '', company: '',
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

  const next = () => {
    const found = VALIDATORS[step](values)
    setErrors(found)
    if (Object.keys(found).length === 0) setStep((s) => Math.min(s + 1, formSteps.length - 1))
  }
  const back = () => { setErrors({}); setStep((s) => Math.max(s - 1, 0)) }

  const submit = async () => {
    setStatus('submitting')
    try {
      await submitInquiry(values)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  const reset = () => { setValues(INITIAL); setStep(0); setStatus('idle'); setErrors({}) }

  return { step, values, errors, status, setField, toggleService, toggleAnswer, next, back, submit, reset }
}
