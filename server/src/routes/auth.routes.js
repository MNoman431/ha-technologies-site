import { Router } from 'express'
import { forgotPassword, login, me, resetPassword, signup } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { authLimiter, resetLimiter } from '../middleware/rateLimit.js'

const router = Router()

router.post('/signup', authLimiter, signup)
router.post('/login', authLimiter, login)
router.get('/me', requireAuth, me)
router.post('/forgot-password', resetLimiter, forgotPassword)
router.post('/reset-password', resetLimiter, resetPassword)

export default router
