import { env } from '../config/env.js'
import { site } from './siteInfo.js'
import { SERVICE_LABELS } from './inquiry.constants.js'
import { escapeHtml, sendMail } from './mail.service.js'

const label = (id) => SERVICE_LABELS[id] ?? id
const e = escapeHtml

/** Plain "Label: value" rows for the lead, skipping empty ones. Shared by the text and HTML versions. */
function rows(i) {
  return [
    ['Reference', i.reference],
    ['Services', i.services.map(label).join(', ')],
    ['Priority', i.priority],
    ['Location', i.location],
    ['Industry', i.industry],
    ['Budget', i.budget ? `${i.currency} · ${i.budget}` : ''],
    ['Start', i.start],
    ['Reference link', i.link],
    ['Name', i.name],
    ['Email', i.email],
    ['Phone', i.phone],
    ['Company', i.company],
  ].filter(([, v]) => v)
}

const answerLines = (i) =>
  Object.entries(i.answers).map(([key, values]) => {
    const [service, question] = key.split('.')
    return [`${label(service)} · ${question.replace(/-/g, ' ')}`, values.join(', ')]
  })

/** Lead notification to the team. Reply-To is the visitor, so "Reply" in the mailbox answers them directly. */
export async function sendTeamNotification(i) {
  const to = env.inquiry.notifyTo
  if (!to.length) return { delivered: false, skipped: true }
  const main = rows(i)
  const extra = answerLines(i)
  const text = [
    `New consultation request ${i.reference}`, '',
    ...main.map(([k, v]) => `${k}: ${v}`), '',
    ...(extra.length ? ['Their answers:', ...extra.map(([k, v]) => `  ${k}: ${v}`), ''] : []),
    'About the business:', i.about,
  ].join('\n')
  const table = (list) => list.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#667;vertical-align:top">${e(k)}</td><td style="padding:4px 0">${e(v)}</td></tr>`).join('')
  const html = `<div style="font-family:Arial,sans-serif;max-width:620px;color:#1c2024">
  <h2 style="margin:0 0 12px">New consultation request <span style="color:#0d5c52">${e(i.reference)}</span></h2>
  <table style="border-collapse:collapse;font-size:14px">${table(main)}</table>
  ${extra.length ? `<h3 style="margin:18px 0 6px;font-size:14px">Their answers</h3><table style="border-collapse:collapse;font-size:14px">${table(extra)}</table>` : ''}
  <h3 style="margin:18px 0 6px;font-size:14px">About the business</h3>
  <p style="white-space:pre-wrap;margin:0;font-size:14px">${e(i.about)}</p>
</div>`
  return sendMail({ to, subject: `New enquiry ${i.reference}: ${i.name} (${i.services.map(label).join(', ')})`.slice(0, 200), text, html, replyTo: i.email })
}

/** Confirmation to the visitor: what we received and what happens next. */
export async function sendConfirmation(i) {
  const services = i.services.map(label).join(', ')
  const text = `Hi ${i.name},

Thanks for getting in touch. We have your brief (reference ${i.reference}).

What you asked about: ${services}

What happens next:
1. A consultant reads your brief and prepares questions for you.
2. We reply within one working day.
3. We set up a short discovery call at a time that suits you.

Prefer to talk now? Call ${site.phone} or write to ${site.email}.

HA Technologies`
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1c2024">
  <p>Hi ${e(i.name)},</p>
  <p><strong>Thanks for getting in touch.</strong> We have your brief (reference <strong>${e(i.reference)}</strong>).</p>
  <p style="margin:0 0 4px"><strong>What you asked about:</strong> ${e(services)}</p>
  <p style="margin:14px 0 4px"><strong>What happens next</strong></p>
  <ol style="margin:0 0 14px;padding-left:20px"><li>A consultant reads your brief and prepares questions for you.</li><li>We reply within one working day.</li><li>We set up a short discovery call at a time that suits you.</li></ol>
  <p>Prefer to talk now? Call <a href="${e(site.phoneHref)}">${e(site.phone)}</a> or write to <a href="mailto:${e(site.email)}">${e(site.email)}</a>.</p>
  <p style="color:#667">HA Technologies</p>
</div>`
  return sendMail({ to: i.email, subject: `We received your request (${i.reference})`, text, html, replyTo: env.inquiry.notifyTo[0] })
}
