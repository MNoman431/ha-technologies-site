import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import routes from './routes/index.js'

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
  app.use(express.json({ limit: '10kb' }))

  app.use('/api', routes)
  app.use(notFound)
  app.use(errorHandler)
  return app
}
