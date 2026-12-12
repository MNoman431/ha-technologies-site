import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

const smtpConfigured = Boolean(env.smtp.host)

const transport = smtpConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null

/**
 * Sends the reset email. Returns { delivered, devLink }:
 *  - SMTP configured → emailed, devLink is null.
 *  - Not configured (development only) → the link is logged and returned so the flow can be tested.
 *  - Not configured in production → nothing is sent; that's a deployment error, logged loudly.
 */
export async function sendPasswordReset({ to, name, link }) {
  if (!transport) {
    if (env.isProd) {
      console.error('[mail] SMTP is not configured; password reset email NOT sent.')
      return { delivered: false, devLink: null }
    }
    console.log(`\n[mail] SMTP not configured — password reset link for ${to}:\n  ${link}\n`)
    return { delivered: false, devLink: link }
  }
  await transport.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Reset your HA Technologies password',
    text: `Hi ${name},\n\nUse this link to choose a new password (valid for ${env.resetTtlMinutes} minutes):\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
  })
  return { delivered: true, devLink: null }
}
