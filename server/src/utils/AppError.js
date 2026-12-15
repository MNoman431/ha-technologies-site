/** Error that is safe to show the client: carries an HTTP status and optional per-field messages. */
export class AppError extends Error {
  constructor(status, message, fields, code) {
    super(message)
    this.status = status
    this.fields = fields
    this.code = code // machine-readable reason the client can branch on, e.g. EMAIL_NOT_VERIFIED
    this.expose = true
  }
}
