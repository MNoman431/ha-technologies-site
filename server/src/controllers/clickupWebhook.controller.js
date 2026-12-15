import crypto from 'node:crypto'
import { env } from '../config/env.js'

/**
 * ClickUp webhook -> GitHub Actions.
 *
 *   ClickUp (taskCreated / taskTagUpdated / taskUpdated)  --signed POST-->  this handler
 *   handler: verify X-Signature  ->  re-read the task from ClickUp  ->  right list? has the ai-ui tag? open?
 *            ->  GitHub repository_dispatch "clickup-ui-task"  ->  .github/workflows/clickup-ui-task.yml
 *
 * Rules: unsigned or wrongly signed requests do nothing; the webhook body is never trusted for the task's contents (the task
 * is fetched from ClickUp with our own token); nothing here edits code or merges anything (the workflow only opens a PR).
 * Secrets are never logged or returned. Failures that ClickUp should retry answer 5xx; "not for us" answers 200.
 */

const EVENTS = new Set(['taskCreated', 'taskTagUpdated', 'taskUpdated'])
const TASK_ID = /^[A-Za-z0-9_-]{3,40}$/
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/
const TIMEOUT_MS = 6000
export const LIMITS = { title: 200, detail: 4000 }

const sha256hex = (raw, secret) => crypto.createHmac('sha256', secret).update(raw).digest('hex')

/** Constant-time check of ClickUp's X-Signature (hex HMAC-SHA256 of the raw body). */
export function validSignature(raw, header, secret) {
  if (!secret || !header || typeof header !== 'string') return false
  const given = Buffer.from(header.trim().toLowerCase(), 'utf8')
  const expected = Buffer.from(sha256hex(raw, secret), 'utf8')
  return given.length === expected.length && crypto.timingSafeEqual(given, expected)
}

/** What went wrong without ever echoing a token (upstream messages can contain request details). */
class Upstream extends Error {
  constructor(service, status) { super(`${service} answered ${status}`); this.service = service; this.status = status }
}

async function call(service, url, init) {
  let res
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch (err) {
    throw new Upstream(service, err.name === 'TimeoutError' ? 'a timeout' : 'a network error')
  }
  return res
}

async function getTask(id) {
  const res = await call('ClickUp', `https://api.clickup.com/api/v2/task/${encodeURIComponent(id)}?include_markdown_description=true`, {
    headers: { Authorization: env.clickup.apiToken },
  })
  if (res.status === 404 || res.status === 403) return null // deleted, or not ours
  if (!res.ok) throw new Upstream('ClickUp', res.status)
  return res.json()
}

async function dispatch(payload) {
  const { githubToken, repo, dispatchEvent } = env.clickup
  const res = await call('GitHub', `https://api.github.com/repos/${repo}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'ha-technologies-clickup-webhook',
    },
    body: JSON.stringify({ event_type: dispatchEvent, client_payload: payload }),
  })
  if (res.status !== 204) throw new Upstream('GitHub', res.status)
}

const clean = (text, max) => String(text ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max)

/** Why a verified event is not for us, or null when it is. */
export function skipReason(task) {
  const c = env.clickup
  if (c.listId && String(task.list?.id) !== String(c.listId)) return 'different list'
  if (!(task.tags ?? []).some((t) => String(t.name).toLowerCase() === c.tag)) return `no "${c.tag}" tag`
  if (['closed', 'done'].includes(String(task.status?.type ?? '').toLowerCase())) return 'task is closed'
  if (!clean(task.name, 1) && !clean(task.markdown_description ?? task.text_content ?? task.description, 1)) return 'task has no text'
  return null
}

export async function clickupWebhook(req, res) {
  const c = env.clickup
  const missing = [['CLICKUP_WEBHOOK_SECRET', c.webhookSecret], ['CLICKUP_API_TOKEN', c.apiToken], ['GITHUB_DISPATCH_TOKEN', c.githubToken]].filter(([, v]) => !v).map(([k]) => k)
  if (missing.length || !REPO.test(c.repo)) {
    console.error(`[clickup] webhook not configured (missing: ${missing.join(', ') || 'valid GITHUB_REPO'})`)
    return res.status(503).json({ ok: false, message: 'Webhook is not configured.' })
  }

  const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0)
  if (!validSignature(raw, req.get('x-signature'), c.webhookSecret)) {
    console.warn('[clickup] rejected a request with a missing or invalid signature')
    return res.status(401).json({ ok: false, message: 'Invalid signature.' })
  }

  let body
  try { body = JSON.parse(raw.toString('utf8')) } catch { return res.status(400).json({ ok: false, message: 'Invalid JSON.' }) }
  const { event, task_id: taskId } = body ?? {}
  if (!EVENTS.has(event)) return res.status(200).json({ ok: true, ignored: 'event' })
  if (typeof taskId !== 'string' || !TASK_ID.test(taskId)) return res.status(400).json({ ok: false, message: 'Invalid task id.' })

  try {
    const task = await getTask(taskId)
    if (!task) return res.status(200).json({ ok: true, ignored: 'task not found' })
    const why = skipReason(task)
    if (why) {
      console.log(`[clickup] ${event} ${taskId}: ignored (${why})`)
      return res.status(200).json({ ok: true, ignored: why })
    }
    await dispatch({
      task_id: taskId,
      task_title: clean(task.name, LIMITS.title),
      more_detail: clean(task.markdown_description ?? task.text_content ?? task.description, LIMITS.detail),
      source: 'clickup-webhook',
    })
    console.log(`[clickup] ${event} ${taskId}: dispatched to GitHub Actions`)
    return res.status(202).json({ ok: true, dispatched: true })
  } catch (err) {
    // 5xx makes ClickUp retry; the hourly schedule in the workflow is the safety net.
    console.error(`[clickup] ${event} ${taskId}: ${err instanceof Upstream ? err.message : 'unexpected error'}`)
    return res.status(502).json({ ok: false, message: 'Could not hand the task to GitHub.' })
  }
}
