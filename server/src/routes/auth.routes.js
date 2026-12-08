import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ah } from '../utils/httpError.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/auth.controller.js';

const limiter = (max, message) => rateLimit({
  windowMs: 60_000, max, standardHeaders: true, legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT', message } }),
});
const tooMany = "Juda ko'p urinish. 1 daqiqadan keyin qayta urinib ko'ring";

const r = Router();
r.post('/register', limiter(5, tooMany), validate(v.register), ah(c.register));
r.post('/login', limiter(10, tooMany), validate(v.login), ah(c.login));
r.post('/logout', ah(c.logout));
r.get('/me', optionalAuth, ah(c.me));
r.patch('/me', requireAuth, validate(v.updateMe), ah(c.updateMe));
r.post('/change-password', requireAuth, validate(v.changePassword), ah(c.changePassword));
export default r;
