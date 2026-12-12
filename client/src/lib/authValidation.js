// Client-side mirror of the server's rules (server/src/utils/validators.js) for instant feedback.
// The server is still the source of truth; its field errors are shown too.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validateName = (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).')
export const validateEmail = (v) => (EMAIL.test(v.trim()) ? '' : 'Please enter a valid email address.')
export const validateNewPassword = (v) => {
  if (v.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Password must include at least one letter and one number.'
  return ''
}
export const PASSWORD_HINT = 'At least 8 characters, with a letter and a number.'
