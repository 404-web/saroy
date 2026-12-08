import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import { config } from '../config.js';
import * as c from '../controllers/payments.controller.js';

const cardLimiter = rateLimit({
  windowMs: 60_000, max: config.isTest ? 1000 : 10, keyGenerator: (req) => `u${req.user?.id}`,
  standardHeaders: true, legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT', message: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring" } }),
});

const r = Router();
r.use(requireAuth);
r.post('/cash', requireRole('WAITER', 'MANAGER', 'DIRECTOR'), validate(v.cash), ah(c.cash));
r.post('/card', requireRole('CUSTOMER', 'WAITER', 'MANAGER', 'DIRECTOR'), cardLimiter, validate(v.card), ah(c.card));
r.get('/', requireRole('MANAGER', 'DIRECTOR'), validate(v.paymentsQuery, 'query'), ah(c.list));
r.get('/export.csv', requireRole('MANAGER', 'DIRECTOR'), validate(v.paymentsQuery, 'query'), ah(c.exportCsv));
export default r;
