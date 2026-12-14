import { useState } from 'react'

/**
 * Generic state for the auth forms.
 *  validators: { field: (value, values) => 'message' | '' }   (client-side, run on submit)
 *  onSubmit:   async (values) => void — may throw an ApiError whose `fields` map onto inputs.
 */
export function useAuthForm({ initial, validators = {}, onSubmit }) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }))
    setErrors((er) => ({ ...er, [name]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const found = {}
    for (const [field, check] of Object.entries(validators)) {
      const message = check(values[field] ?? '', values)
      if (message) found[field] = message
    }
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    setFormError('')
    try {
      await onSubmit(values)
    } catch (err) {
      if (err.fields) setErrors(err.fields)
      setFormError(err.fields ? '' : err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return { values, errors, formError, submitting, setField, setFormError, handleSubmit }
}
