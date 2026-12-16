import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { initDatabase } from './db/init.js'
import routes from './routes/index.js'
import clickupWebhookRoutes from './routes/clickupWebhook.routes.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1) // correct client IPs for rate limiting behind a reverse proxy

  app.use(helmet())
  app.use(cors({
    origin(origin, cb) {
      // No Origin header = same-origin / curl / server-to-server: allow. Browsers must be on the allow-list.
      cb(null, !origin || env.clientUrls.includes(origin))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }))
  // Webhooks first: they need the raw body for signature checks, which express.json() would consume.
  app.use('/api/webhooks', clickupWebhookRoutes)
  // The consultation wizard carries a free-text brief (up to 5,000 characters) plus answers, so it gets a roomier limit.
  app.use('/api/inquiries', express.json({ limit: '48kb' }))
  app.use(express.json({ limit: '10kb' }))

  app.use('/api', routes)
  app.use(notFound)
  app.use(errorHandler)
  return app
}

// ---- Vercel ----------------------------------------------------------------------------------------------------
// Vercel's Express detection loads src/app.js and requires a valid DEFAULT export (a request handler). Locally,
// src/server.js uses createApp() directly, so this does not change `npm run dev`.
let app
let ready
// Migrations are idempotent: run them once per warm instance, and retry on the next request if that failed.
const ensureDatabase = () => (ready ??= initDatabase().catch((err) => { ready = undefined; throw err }))

export default async function handler(req, res) {
  try {
    // The webhook never touches the database, so it must not wait on (or fail with) a sleeping Neon instance.
    if (!String(req.url).startsWith('/api/webhooks/')) await ensureDatabase()
  } catch (err) {
    console.error(`[db] unavailable: ${err.message}`)
    return res.status(503).json({ ok: false, message: 'The service is temporarily unavailable. Please try again shortly.' })
  }
  app ??= createApp()
  return app(req, res)
}
