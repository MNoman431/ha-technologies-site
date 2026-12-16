// API client layer. Phase 1: resolves from local data files.
// Phase 2: set USE_API = true (or remove the fallbacks) once Express + MongoDB are running.
import { services } from '../data/servicesData.js'
import { projects } from '../data/projectsData.js'

const API_URL = import.meta.env.VITE_API_URL || '/api'
const USE_API = false

/** Errors carry `status` and (for validation failures) `fields` so forms can show per-field messages. */
export class ApiError extends Error {
  constructor(message, status, fields, code) {
    super(message)
    this.status = status
    this.fields = fields
    this.code = code // e.g. EMAIL_NOT_VERIFIED
  }
}

async function request(path, { token, headers, ...options } = {}) {
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
      ...options,
    })
  } catch {
    throw new ApiError('Can’t reach the server. Check your connection and try again.', 0)
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.message || `Request failed (${res.status})`, res.status, body.fields, body.code)
  return body
}

const delay = (value, ms = 150) => new Promise((resolve) => setTimeout(() => resolve(value), ms))

/** GET /api/services */
export const getServices = () => (USE_API ? request('/services') : delay(services))

/** GET /api/projects */
export const getProjects = () => (USE_API ? request('/projects') : delay(projects))

/**
 * POST /api/inquiries — the 4-step consultation wizard (services, answers, goals, contact details).
 * Resolves { ok, reference, confirmationEmailSent }. Always calls the API, even while USE_API is false for the content
 * helpers: a pretend success here would quietly drop a real lead.
 */
export const submitInquiry = (payload) => request('/inquiries', { method: 'POST', body: JSON.stringify(payload) })

/** POST /api/applications — payload: { name, email, phone?, discipline, link, message } */
export const submitApplication = (payload) =>
  USE_API
    ? request('/applications', { method: 'POST', body: JSON.stringify(payload) })
    : delay({ ok: true, received: payload }, 600)

// Per-service page content: one JSON file per service, loaded on demand.
// Phase 2: replace with `request('/services/' + slug)` (GET /api/services/:slug).
const servicePages = import.meta.glob('../data/services/*.json', { import: 'default' })

/** GET /api/services/:slug */
export async function getServicePage(slug) {
  if (USE_API) return request(`/services/${slug}`)
  const load = servicePages[`../data/services/${slug}.json`]
  if (!load) throw new Error(`No page content for "${slug}"`)
  return load()
}

/** GET /api/services/hub */
export async function getServicesHub() {
  return servicePages['../data/services/_hub.json']()
}

// Blog: an index file for the list plus one JSON file per post, loaded on demand.
// Phase 2: GET /api/posts and GET /api/posts/:slug.
const blogFiles = import.meta.glob('../data/blog/*.json', { import: 'default' })

/** GET /api/posts — newest first. */
export const getPosts = () => (USE_API ? request('/posts') : blogFiles['../data/blog/_index.json']())

/** GET /api/posts/:slug */
export async function getPost(slug) {
  if (USE_API) return request(`/posts/${slug}`)
  const load = blogFiles[`../data/blog/${slug}.json`]
  if (!load || slug.startsWith('_')) throw new Error(`No post "${slug}"`)
  return load()
}

// ---- Auth: always talks to the real API (there is no local fallback for accounts). ----
const post = (path, payload) => request(path, { method: 'POST', body: JSON.stringify(payload) })

/** POST /api/auth/signup — { name, email, password } → { verificationRequired, email, emailSent, devOtp? }. Emails a 6-digit code; no session. */
export const signup = (payload) => post('/auth/signup', payload)
/** POST /api/auth/verify-email — { email, otp } → { verified }. Activates the account. */
export const verifyEmail = (payload) => post('/auth/verify-email', payload)
/** POST /api/auth/resend-verification — { email } → { message, devOtp? (development only) } */
export const resendVerification = (payload) => post('/auth/resend-verification', payload)
/** POST /api/auth/login — { email, password } → { token, user }. 403 with code EMAIL_NOT_VERIFIED until the email is verified. */
export const login = (payload) => post('/auth/login', payload)
/** GET /api/auth/me → { user } */
export const getMe = (token) => request('/auth/me', { token })
/** POST /api/auth/forgot-password — { email } → { message, devOtp? (development only, when no SMTP) }. Emails a 6-digit code. */
export const forgotPassword = (payload) => post('/auth/forgot-password', payload)
/** POST /api/auth/verify-otp — { email, otp } → { resetToken } */
export const verifyOtp = (payload) => post('/auth/verify-otp', payload)
/** POST /api/auth/reset-password — { token: resetToken, password } → { token, user } */
export const resetPassword = (payload) => post('/auth/reset-password', payload)

/** POST /api/chat — { message, history } → { answer, sources: [{ title, url }], mode } */
export const sendChat = (payload) => post('/chat', payload)
