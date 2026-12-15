import { Router } from 'express'
import { forgotPassword, login, me, resendVerification, resetPassword, signup, verifyEmail, verifyOtp } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { authLimiter, resetLimiter, verifyLimiter } from '../middleware/rateLimit.js'

const router = Router()

router.post('/signup', authLimiter, signup)
router.post('/login', authLimiter, login)
router.post('/verify-email', verifyLimiter, verifyEmail)
router.post('/resend-verification', resetLimiter, resendVerification)
router.get('/me', requireAuth, me)
router.post('/forgot-password', resetLimiter, forgotPassword)
router.post('/verify-otp', verifyLimiter, verifyOtp)
router.post('/reset-password', resetLimiter, resetPassword)

export default router
