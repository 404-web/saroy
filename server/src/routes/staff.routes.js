import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/staff.controller.js';

const r = Router();
r.use(requireAuth);
r.get('/', requireRole('MANAGER', 'DIRECTOR'), ah(c.list));
r.post('/', requireRole('MANAGER', 'DIRECTOR'), validate(v.staffCreate), ah(c.create));
r.patch('/:id', requireRole('MANAGER', 'DIRECTOR'), validate(v.staffUpdate), ah(c.update));
r.post('/:id/reset-password', requireRole('DIRECTOR'), ah(c.resetPassword));
r.get('/:id/profile', requireRole('DIRECTOR'), ah(c.profile));
export default r;
