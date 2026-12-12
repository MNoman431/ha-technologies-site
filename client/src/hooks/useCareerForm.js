import { useState } from 'react'
import { submitApplication } from '../services/api.js'

const INITIAL = { name: '', email: '', phone: '', discipline: '', link: '', message: '' }

const validate = (v) => ({
  ...(v.name.trim() ? {} : { name: 'Please enter your name.' }),
  ...(/^\S+@\S+\.\S+$/.test(v.email) ? {} : { email: 'Please enter a valid email.' }),
  ...(v.discipline ? {} : { discipline: 'Choose a discipline.' }),
  ...(/^https?:\/\/\S+\.\S+/.test(v.link.trim()) ? {} : { link: 'Add a view-only CV or portfolio link starting with https://' }),
})

/** State for the careers CV-link application form. */
export function useCareerForm() {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | success | error

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setStatus('submitting')
    try {
      await submitApplication(values)
      setStatus('success')
      setValues(INITIAL)
    } catch {
      setStatus('error')
    }
  }

  return { values, errors, status, setField, submit, reset: () => setStatus('idle') }
}
