import { Router } from 'express'
import { query } from '../db/index.js'
import authRoutes from './auth.routes.js'
import chatRoutes from './chat.routes.js'
import inquiryRoutes from './inquiry.routes.js'

const router = Router()

router.get('/health', async (_req, res) => {
  let db = 'up'
  try { await query('SELECT 1') } catch { db = 'down' }
  res.status(db === 'up' ? 200 : 503).json({ ok: db === 'up', service: 'ha-technologies-api', db, uptime: Math.round(process.uptime()), time: new Date().toISOString() })
})
router.use('/auth', authRoutes)
router.use('/chat', chatRoutes)
router.use('/inquiries', inquiryRoutes)
// Next: router.use('/services', ...), router.use('/projects', ...)

export default router
