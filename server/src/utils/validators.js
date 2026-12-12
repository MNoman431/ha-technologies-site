// Small, dependency-free validators. Each returns { value, errors } where errors is { field: message }.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const normalizeEmail = (v) => String(v ?? '').trim().toLowerCase()

export function checkName(v) {
  const name = String(v ?? '').trim().replace(/\s+/g, ' ')
  if (name.length < 2) return { error: 'Please enter your name (at least 2 characters).' }
  if (name.length > 80) return { error: 'Name must be 80 characters or fewer.' }
  return { value: name }
}

export function checkEmail(v) {
  const email = normalizeEmail(v)
  if (!email || email.length > 254 || !EMAIL.test(email)) return { error: 'Please enter a valid email address.' }
  return { value: email }
}

/** Min 8 chars, at least one letter and one number. Max 72 bytes because bcrypt ignores the rest. */
export function checkNewPassword(v) {
  const pw = typeof v === 'string' ? v : ''
  if (pw.length < 8) return { error: 'Password must be at least 8 characters.' }
  if (Buffer.byteLength(pw, 'utf8') > 72) return { error: 'Password must be 72 bytes or fewer.' }
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return { error: 'Password must include at least one letter and one number.' }
  return { value: pw }
}

/** Run named checks and collect results: collect({ name: checkName(x), email: checkEmail(y) }) */
export function collect(checks) {
  const values = {}
  const errors = {}
  for (const [field, r] of Object.entries(checks)) {
    if (r.error) errors[field] = r.error
    else values[field] = r.value
  }
  return { values, errors, ok: Object.keys(errors).length === 0 }
}
