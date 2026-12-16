import { query } from '../db/index.js'

/** @typedef {{ id: string, reference: string, createdAt: string }} SavedInquiry */

/** Inserts a validated enquiry. Throws pg error 23505 if `reference` collides (caller retries with a new one). */
export async function createInquiry(i) {
  const { rows } = await query(
    `INSERT INTO inquiries
       (reference, services, answers, priority, location, industry, about, currency, budget, start_timing, link, name, email, phone, company)
     VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     RETURNING id, reference, created_at AS "createdAt"`,
    [i.reference, i.services, JSON.stringify(i.answers), i.priority, i.location, i.industry, i.about, i.currency, i.budget, i.start, i.link, i.name, i.email, i.phone, i.company],
  )
  return rows[0]
}

/** How many enquiries this address sent in the last hour (abuse guard: the confirmation email goes to whoever they typed). */
export async function countRecentByEmail(email) {
  const { rows } = await query(
    `SELECT count(*)::int AS n FROM inquiries WHERE email = $1 AND created_at > now() - interval '1 hour'`,
    [email],
  )
  return rows[0].n
}

/** Records how each email went. Column names are fixed here, never taken from input. */
export async function setEmailStatuses(id, { team, confirmation }) {
  await query(
    `UPDATE inquiries SET team_email_status = $2, confirmation_email_status = $3, updated_at = now() WHERE id = $1`,
    [id, team, confirmation],
  )
}
