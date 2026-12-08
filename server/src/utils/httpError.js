export class HttpError extends Error {
  constructor(status, message, code = 'ERROR', fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
export const badRequest = (msg, fields) => new HttpError(400, msg, 'BAD_REQUEST', fields);
export const notFound = (msg = 'Topilmadi') => new HttpError(404, msg, 'NOT_FOUND');
export const forbidden = (msg = "Bu amal uchun ruxsatingiz yo'q") => new HttpError(403, msg, 'FORBIDDEN');
export const conflict = (msg) => new HttpError(409, msg, 'CONFLICT');
// Wrap async route handlers so thrown errors reach the error handler.
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
