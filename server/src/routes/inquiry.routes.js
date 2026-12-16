import { Router } from 'express'
import { createEnquiry } from '../controllers/inquiry.controller.js'
import { inquiryLimiter } from '../middleware/rateLimit.js'

const router = Router()
router.post('/', inquiryLimiter, createEnquiry)

export default router
