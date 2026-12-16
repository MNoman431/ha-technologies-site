# HA Technologies API

Express backend. Today: authentication. Next: `GET /api/services`, `GET /api/projects`, `POST /api/inquiries` (same PostgreSQL database).

## Setup
1. Create a free project at [neon.tech](https://neon.tech) → **Connect** → copy the connection string (the pooled one).
2. ```
   cd server
   npm install
   cp .env.example .env     # then paste DATABASE_URL (and optionally JWT_SECRET)
   npm run dev              # http://localhost:5000/api/health
   ```
3. On start the server connects, creates the `users` table if it doesn't exist and records the migration — nothing to run by hand, and restarting is safe. If `DATABASE_URL` is missing or wrong it exits with a clear message instead of starting half-working.

TLS to Neon is on by default (certificate verified). For a local non-TLS Postgres use a `localhost` URL or `DATABASE_SSL=false`.

The React app (`cd client && npm run dev`) proxies `/api` to port 5000 (see `client/vite.config.js`).

## Auth endpoints
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/signup` | `name, email, password` | 201 + `{ verificationRequired, email, emailSent }`, **no token**: the account is unverified and a 6-digit code is emailed (returned as `devOtp` in dev without SMTP). 409 if a *verified* account has the email; re-signing up an unverified address reclaims it |
| POST | `/api/auth/verify-email` | `email, otp` | 200 `{ verified: true }`; 400 if wrong/expired. Code expires in 10 min, dies after 5 wrong tries |
| POST | `/api/auth/resend-verification` | `email` | always the same reply; 60s cooldown; sends only to existing unverified accounts |
| POST | `/api/auth/login` | `email, password` | 200 + `{ token, user }`; 401 on bad credentials; **403 `code: EMAIL_NOT_VERIFIED`** until the email is verified |
| GET | `/api/auth/me` | — (`Authorization: Bearer <token>`) | current user |
| POST | `/api/auth/forgot-password` | `email` | always the same reply; emails a 6-digit code (logged + returned as `devOtp` in dev without SMTP). 60s resend cooldown |
| POST | `/api/auth/verify-otp` | `email, otp` | 200 + `{ resetToken }`; 400 if wrong/expired. Code expires in 10 min and dies after 5 wrong tries |
| POST | `/api/auth/reset-password` | `token (resetToken), password` | single use, expires; revokes older sessions |
| GET | `/api/health` | — | liveness + database check (503 if the database is unreachable) |

Passwords: 8+ chars with a letter and a number, bcrypt (12 rounds). Reset tokens are random, stored hashed, valid `RESET_TOKEN_TTL_MINUTES`.
**Development reset flow:** with no `SMTP_HOST`, the reset link is printed in the server log and returned as `devResetLink` (never in production).

## Structure
```
src/
  server.js, app.js     bootstrap, middleware stack
  config/env.js         env parsing + safety checks
  routes/               route tables (index.js mounts /api)
  controllers/          request handlers
  middleware/           auth, rate limits, error handling
  db/                   pg pool, migration runner, migrations/*.sql
  models/user.model.js  user queries (PostgreSQL, parameterised)
  services/             password, token, mail
  utils/                validators, AppError
```

## Database
`src/db/migrations/*.sql` run in filename order and are tracked in `schema_migrations`. To change the schema add `002_something.sql`; never edit an applied file.

Table `users`: `id uuid`, `name`, `email` (lowercase, unique index → duplicates return 409 even under concurrent signups), `password_hash`, `token_version` (bumped on password reset; revokes old JWTs), `reset_token_hash` / `reset_token_expires` (only the SHA-256 of the emailed token is stored; redeeming it is a single atomic `UPDATE`, so it works once), `created_at`, `updated_at`.

## Tests
`npm run test:smoke` runs the whole auth API against an in-memory PostgreSQL (PGlite) — no Neon account or network needed. It covers signup/login/me/forgot/reset, unique-constraint 409s, concurrent signups and concurrent reset redemptions, expiry, revocation, CORS, rate limits and a database outage (503).

## Consultation enquiries — `POST /api/inquiries`
The 4-step "Let's make it happen" wizard (Services, Goals, Contact, Review) posts here.
- **Saved first:** the lead is validated and written to the `inquiries` table (migration `004_inquiries.sql`: services, follow-up answers as JSON, goals, contact details, `status` new/contacted/qualified/won/lost/spam, timestamps). It gets a reference like `HA-7K3QX9`.
- **Then two emails:** a notification to `INQUIRY_NOTIFY_TO` (falls back to `SMTP_USER`; Reply-To is the visitor) and a confirmation to the visitor. Their outcome is stored on the row (`team_email_status`, `confirmation_email_status`: sent / failed / skipped). SMTP trouble never fails the request: the visitor still gets 201 and the lead is saved.
- **Guards:** per-IP limit (6 per 15 min), at most 3 enquiries per email address per hour (`INQUIRY_MAX_PER_EMAIL_HOUR`), a honeypot field, a service allow-list (keep `services/inquiry.constants.js` in step with the client's `formData.js`), length caps, and HTML-escaped email bodies.
- **Check:** `npm run test:inquiry` (validation, persistence, real SMTP to a local fake mail server, SMTP-down behaviour).
- **Reading leads for now:** `SELECT reference, name, email, services, status, created_at FROM inquiries ORDER BY created_at DESC;` (there is no admin UI yet).

## Chatbot (RAG) — `POST /api/chat`
Body `{ "message": "…", "history": [{ "role": "user|assistant", "content": "…" }] }` → `{ ok, answer, sources: [{ title, url }], mode }`.
- **Knowledge base:** `npm run build:kb` chunks the site's own content (services, products, company pages, case studies, FAQs, blog) from `client/src/data` into `src/knowledge/kb.json` (~1,000 chunks). Re-run it after content changes.
- **Retrieval:** in-memory BM25 over the chunks (title/section boosted, synonyms, blog posts down-weighted, max 2 chunks per page). Questions that don't match well are refused, and the LLM is never called for them.
- **Answers:** with `GROQ_API_KEY` and/or `ANTHROPIC_API_KEY` set, an LLM writes the answer from the retrieved passages only (Groq is tried first, then Anthropic; `CHAT_PROVIDER` forces one). Without a key, or if every provider times out, errors or is rate-limited, the bot quotes the best-matching passages (`mode: "retrieval"`). `mode` is `llm` (with `provider` and `model`), `retrieval` or `no-answer`.
- **Limits:** message ≤ 800 chars, history ≤ 8 turns, 15 requests/minute per IP.
- **Checks:** `npm run test:chat` (retrieval and refusal, no network).

## Deploying to Vercel
Two Vercel projects from the same repo:
1. **API** — Root Directory **must be `server`** (not the repo root), Framework "Other". `src/app.js` default-exports a request handler and `api/index.js` re-exports it; a missing default export is what causes `Invalid export found in module …/src/app.js`. Env vars: `DATABASE_URL`, `JWT_SECRET` (required in production), `CLIENT_URL` (the client's https origin, no trailing slash), `GROQ_API_KEY` (optional), `NODE_ENV=production`. `api/index.js` + `vercel.json` do the rest.
2. **Client** — Root Directory `client`, Framework "Vite". Env var: `VITE_API_URL=https://<api-project>.vercel.app/api`. `vercel.json` rewrites every path to `index.html` so deep links like `/services/` work.
Deploy the API first, then set `VITE_API_URL`, deploy the client, then put the client URL into the API's `CLIENT_URL` and redeploy the API.

## Hybrid search (pgvector) — optional
Chat retrieval combines BM25 (keywords, in memory from `kb.json`) with cosine similarity over embeddings stored in Neon (`kb_chunks`, pgvector + HNSW), merged with Reciprocal Rank Fusion. Everything else (grounding prompt, `{ title, url }` sources, refusal reply, rate limit) is unchanged. If anything about semantic search fails — no key, API down, table missing, `HYBRID_SEARCH=off` — the bot silently uses BM25 only.
1. Add `GEMINI_API_KEY` (or `OPENAI_API_KEY`) to `server/.env` and to the backend's Vercel env (query embeddings happen per chat message).
2. `npm run db:vector` — enables pgvector, creates `kb_chunks` and its index. Idempotent; deliberately not part of the automatic start-up migrations.
3. `npm run build:kb && npm run index:kb` — incremental: only new/changed chunks are embedded, removed chunks are deleted, nothing is duplicated (`-- --dry-run` previews, `-- --force` re-embeds all).
4. `npm run calibrate:vectors` — compares BM25 vs hybrid on paraphrased questions and suggests `VECTOR_MIN_SIMILARITY`. Until that is set, vectors only improve ranking; BM25 alone decides whether a question is answerable.
5. `npm run test:hybrid` — plumbing tests on a throw-away table (fake embedder, no key needed).

## ClickUp task -> Pull Request (webhook)
Tag a ClickUp task `ai-ui` and a Pull Request with the UI change appears, without opening GitHub.

```
ClickUp (taskCreated / taskTagUpdated)
   -> POST /api/webhooks/clickup        verifies X-Signature, re-reads the task, checks list + tag + open
   -> GitHub repository_dispatch        event "clickup-ui-task", payload { task_id, task_title, more_detail }
   -> .github/workflows/clickup-ui-task.yml   Groq edit of client/src, npm run build, PR on ai/clickup-<id>-<slug>
```
Nothing is merged automatically. The workflow also runs hourly as a safety net, and `workflow_dispatch` is still there for manual tests.

**Environment variables (backend / Vercel):** `CLICKUP_WEBHOOK_SECRET`, `CLICKUP_API_TOKEN`, `CLICKUP_LIST_ID`, `GITHUB_DISPATCH_TOKEN`
(optional: `CLICKUP_TAG`, `GITHUB_REPO`, `GITHUB_DISPATCH_EVENT`). With any of the first four missing the endpoint answers 503 and does nothing.
`GITHUB_DISPATCH_TOKEN` is a fine-grained personal access token limited to this repository with **Contents: Read and write**.

**Register the webhook** (after the backend is deployed): `npm run webhook:clickup -- register https://<backend>/api/webhooks/clickup`.
It prints the signing secret once; put it in `CLICKUP_WEBHOOK_SECRET`. `list` and `delete <id>` manage existing webhooks.
Tests: `npm run test:webhook` (signature, filtering, retries, no secret in logs; stubbed ClickUp/GitHub, no network).

### Email verification (migration `003_email_verification.sql`)
Sign-up codes live in their own `verify_otp_*` columns (separate from the password-reset code) and are stored as keyed hashes. Accounts that existed before the migration are marked verified so nobody is locked out. A completed password reset also verifies the email, since the code was sent to it.
