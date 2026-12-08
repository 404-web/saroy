import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/ratings.controller.js';

const r = Router();
r.get('/public', ah(c.publicList));
r.post('/', requireAuth, requireRole('CUSTOMER'), validate(v.rating), ah(c.create));
export default r;
