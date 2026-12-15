import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export function notFound(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

/** Express 5 forwards async rejections here. Only AppErrors expose their message; everything else is a generic 500. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.parse.failed') err = new AppError(400, 'Request body is not valid JSON.')
  if (err.type === 'entity.too.large') err = new AppError(413, 'Request body is too large.')

  // Database unreachable (network down, Neon waking up, server shutting down): say so instead of a vague 500.
  if (!err.expose && (['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET'].includes(err.code) || /^(08|57P)/.test(err.code ?? '') || /timeout exceeded when trying to connect|Connection terminated/i.test(err.message))) {
    console.error(`[db] unavailable: ${err.message}`)
    err = new AppError(503, 'The service is temporarily unavailable. Please try again in a moment.')
  }

  const status = err.expose ? err.status : 500
  if (status >= 500 && status !== 503) console.error('[error]', err)
  res.status(status).json({
    ok: false,
    message: err.expose ? err.message : 'Something went wrong. Please try again.',
    ...(err.fields && { fields: err.fields }),
    ...(err.expose && err.code && { code: err.code }),
    ...(!env.isProd && status >= 500 && { debug: err.message }),
  })
}
