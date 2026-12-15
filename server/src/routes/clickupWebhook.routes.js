import express, { Router } from 'express'
import { clickupWebhook } from '../controllers/clickupWebhook.controller.js'
import { webhookLimiter } from '../middleware/rateLimit.js'

// The signature is computed over the exact bytes ClickUp sent, so this route needs the RAW body. It is therefore mounted in
// app.js BEFORE express.json(), and uses its own small raw parser.
const router = Router()
router.post('/clickup', webhookLimiter, express.raw({ type: '*/*', limit: '256kb' }), clickupWebhook)
export default router
