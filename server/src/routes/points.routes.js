import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/points.controller.js';

const r = Router();
r.use(requireAuth);
r.get('/leaderboard', requireRole('WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'), validate(v.pointsQuery, 'query'), ah(c.leaderboard));
r.get('/me', requireRole('WAITER', 'CHEF', 'MANAGER'), ah(c.me));
r.get('/user/:id', requireRole('DIRECTOR'), ah(c.user));
r.post('/manual', requireRole('DIRECTOR'), validate(v.manualPoints), ah(c.manual));
r.get('/employee-of-month', requireRole('DIRECTOR'), ah(c.employeeOfMonth));
r.get('/rules', requireRole('DIRECTOR'), c.rules);
export default r;
