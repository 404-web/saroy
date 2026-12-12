import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Manzil topilmadi' } });
}

// Express detects error handlers by their 4-argument signature.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Fayl hajmi juda katta' : 'Faylni yuklashda xato';
    return res.status(400).json({ error: { code: 'UPLOAD', message } });
  }
  // Malformed ids (e.g. /api/orders/abc → NaN) reach Prisma as invalid queries: a client error, not a crash.
  if (err?.name === 'PrismaClientValidationError') {
    return res.status(400).json({ error: { code: 'BAD_REQUEST', message: "So'rov noto'g'ri" } });
  }
  console.error('[error]', err);
  res.status(500).json({ error: { code: 'SERVER', message: 'Serverda xato yuz berdi' } });
}
