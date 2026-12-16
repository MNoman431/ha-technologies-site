import crypto from 'node:crypto'
import { env } from '../config/env.js'
import { countRecentByEmail, createInquiry, setEmailStatuses } from '../models/inquiry.model.js'
import { CURRENCIES, SERVICE_LABELS } from '../services/inquiry.constants.js'
import { sendConfirmation, sendTeamNotification } from '../services/inquiryMail.service.js'
import { AppError } from '../utils/AppError.js'
import { checkEmail, checkName, collect } from '../utils/validators.js'

const maskEmail = (e) => e.replace(/^(.{2}).*(@.*)$/, '$1***$2')
// No 0/O/1/I so a reference read over the phone is unambiguous.
const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newReference = () => `HA-${Array.from(crypto.randomBytes(6), (b) => REF_CHARS[b % REF_CHARS.length]).join('')}`

/** Single-line text with a length cap. Control characters are removed; blank optional fields become null. */
const text = (v, { max, min = 0, label, optional = false }) => {
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim() : ''
  if (!s) return optional ? { value: null } : { error: `Please fill in ${label}.` }
  if (s.length < min) return { error: `${label} is too short.` }
  if (s.length > max) return { error: `${label} must be ${max} characters or fewer.` }
  return { value: s }
}
const oneLine = (v, opts) => text(typeof v === 'string' ? v.replace(/\s+/g, ' ') : v, opts)

function checkServices(v) {
  if (!Array.isArray(v) || v.length === 0) return { error: 'Pick at least one service.' }
  const ids = [...new Set(v)]
  if (ids.length > Object.keys(SERVICE_LABELS).length || ids.some((id) => typeof id !== 'string' || !(id in SERVICE_LABELS))) {
    return { error: 'One of the selected services is not recognised. Please reload the page and try again.' }
  }
  return { value: ids }
}

/** Follow-up answers are secondary: keep well-formed entries within hard size caps and drop the rest. */
function cleanAnswers(v, services) {
  const out = {}
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out
  for (const [key, list] of Object.entries(v).slice(0, 60)) {
    const [service, question, ...rest] = key.split('.')
    if (rest.length || !services.includes(service) || !/^[a-z0-9-]{1,40}$/.test(question ?? '') || !Array.isArray(list)) continue
    const values = list.filter((x) => typeof x === 'string').map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 120)).filter(Boolean).slice(0, 12)
    if (values.length) out[key] = values
  }
  return out
}

function checkLink(v) {
  const s = typeof v === 'string' ? v.trim() : ''
  if (!s) return { value: null }
  if (s.length > 500) return { error: 'That link is too long.' }
  try {
    const u = new URL(s)
    if (!['http:', 'https:'].includes(u.protocol)) throw new Error('scheme')
    return { value: u.toString() }
  } catch {
    return { error: 'Enter a full link starting with https://' }
  }
}

function checkPhone(v) {
  const s = typeof v === 'string' ? v.trim() : ''
  if (!s) return { value: null }
  if (!/^[0-9+()\-\s.]{5,40}$/.test(s)) return { error: 'Enter a valid phone number.' }
  return { value: s }
}

/** Records how an email attempt went without ever letting a mail problem fail the request. */
async function attempt(kind, email, send) {
  try {
    const r = await send()
    if (r.delivered) return 'sent'
    console.warn(`[inquiry] ${kind} email skipped: SMTP or recipient not configured`)
    return 'skipped'
  } catch (err) {
    console.error(`[inquiry] ${kind} email to ${maskEmail(email)} failed: ${err.message}`)
    return 'failed'
  }
}

/**
 * POST /api/inquiries — saves a consultation request, then emails the team and the visitor.
 * The lead is written to PostgreSQL FIRST; email trouble (SMTP down, not configured) is recorded on the row and never turns a saved
 * lead into an error for the visitor.
 */
export async function createEnquiry(req, res) {
  const b = req.body ?? {}

  // Honeypot: a hidden field real people never fill. Pretend it worked so bots learn nothing.
  if (typeof b.botcheck === 'string' && b.botcheck.trim()) return res.status(201).json({ ok: true, reference: newReference(), confirmationEmailSent: false })

  const { values, errors, ok } = collect({
    services: checkServices(b.services),
    priority: oneLine(b.priority, { max: 120, label: 'a priority' }),
    location: oneLine(b.location, { max: 200, label: 'your target city or country' }),
    industry: oneLine(b.industry, { max: 80, label: 'industry', optional: true }),
    about: text(b.about, { max: 5000, min: 2, label: 'a short description of your business' }),
    budget: oneLine(b.budget, { max: 60, label: 'budget', optional: true }),
    start: oneLine(b.start, { max: 60, label: 'start date', optional: true }),
    link: checkLink(b.link),
    name: checkName(b.name),
    email: checkEmail(b.email),
    phone: checkPhone(b.phone),
    company: oneLine(b.company, { max: 120, label: 'company', optional: true }),
  })
  const currency = CURRENCIES.includes(b.currency) ? b.currency : 'PKR'
  if (!ok) throw new AppError(422, 'Please check the highlighted fields.', errors)

  if (await countRecentByEmail(values.email) >= env.inquiry.perEmailPerHour) {
    throw new AppError(429, 'We already have several requests from this email address. Our team will be in touch shortly, or you can call us.')
  }

  const data = { ...values, currency, answers: cleanAnswers(b.answers, values.services) }
  let saved
  for (let tries = 0; !saved; tries++) {
    try {
      saved = await createInquiry({ ...data, reference: newReference() })
    } catch (err) {
      if (err.code !== '23505' || tries >= 3) throw err // only a reference collision is worth retrying
    }
  }
  const inquiry = { ...data, reference: saved.reference }

  // Both emails at once; each outcome is stored on the row.
  const [team, confirmation] = await Promise.all([
    attempt('team notification', 'team', () => sendTeamNotification(inquiry)),
    attempt('confirmation', data.email, () => sendConfirmation(inquiry)),
  ])
  await setEmailStatuses(saved.id, { team, confirmation }).catch((err) => console.error(`[inquiry] could not record email status: ${err.message}`))
  console.log(`[inquiry] ${saved.reference} saved (team email: ${team}, confirmation: ${confirmation})`)

  res.status(201).json({ ok: true, reference: saved.reference, confirmationEmailSent: confirmation === 'sent' })
}
