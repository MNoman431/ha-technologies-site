import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

const smtpConfigured = Boolean(env.smtp.host)

const transport = smtpConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
      // Fail fast: a hung SMTP server must not hold a request (or a serverless function) open for minutes.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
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

const PURPOSES = {
  reset: {
    label: 'password reset code',
    intro: 'Use this code to reset your HA Technologies password:',
    plain: 'Your password reset code is:',
    ignore: "If you didn't ask for this, ignore this email — your password won't change.",
  },
  verify: {
    label: 'email verification code',
    intro: 'Welcome to HA Technologies! Use this code to verify your email address:',
    plain: 'Your email verification code is:',
    ignore: "If you didn't create an account, you can ignore this email.",
  },
}

/**
 * Emails a 6-digit code. Returns { delivered, devOtp }:
 *  - SMTP configured → emailed, devOtp is null.
 *  - Not configured (development only) → the code is logged and returned so the flow can be tested.
 *  - Not configured in production → nothing is sent; that's a deployment error, logged loudly.
 */
async function sendOtpEmail(purpose, { to, name, otp }) {
  const p = PURPOSES[purpose]
  if (!transport) {
    if (env.isProd) {
      console.error(`[mail] SMTP is not configured; ${p.label} NOT sent.`)
      return { delivered: false, devOtp: null }
    }
    console.log(`\n[mail] SMTP not configured — ${p.label} for ${to}: ${otp}\n`)
    return { delivered: false, devOtp: otp }
  }
  const minutes = env.otpTtlMinutes
  await transport.sendMail({
    from: env.smtp.from,
    to,
    subject: `${otp} is your HA Technologies verification code`,
    text: `Hi ${name},\n\n${p.plain} ${otp}\n\nIt expires in ${minutes} minutes. ${p.ignore}\n\nHA Technologies`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1c2024">
  <p>Hi ${escapeHtml(name)},</p>
  <p>${p.intro}</p>
  <p style="font-size:32px;letter-spacing:8px;font-weight:700;background:#f1f6f5;padding:16px;text-align:center;border-radius:8px">${otp}</p>
  <p style="color:#555">It expires in ${minutes} minutes. ${p.ignore}</p>
</div>`,
  })
  return { delivered: true, devOtp: null }
}

export const sendPasswordOtp = (args) => sendOtpEmail('reset', args)
export const sendVerificationOtp = (args) => sendOtpEmail('verify', args)

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

/**
 * Generic send used by the enquiry emails. Resolves { delivered: true } when SMTP accepted it, { delivered: false, skipped: true }
 * when SMTP is not configured (the caller records that), and THROWS on an SMTP error so the caller can record "failed".
 */
export async function sendMail({ to, subject, text, html, replyTo }) {
  if (!transport) return { delivered: false, skipped: true }
  await transport.sendMail({ from: env.smtp.from, to, subject, text, html, ...(replyTo && { replyTo }) })
  return { delivered: true }
}

export { escapeHtml }
