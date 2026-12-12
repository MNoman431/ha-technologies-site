/** Error that is safe to show the client: carries an HTTP status and optional per-field messages. */
export class AppError extends Error {
  constructor(status, message, fields) {
    super(message)
    this.status = status
    this.fields = fields
    this.expose = true
  }
}
