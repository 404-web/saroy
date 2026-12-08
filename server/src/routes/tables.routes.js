import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/tables.controller.js';

const r = Router();
const mgmt = [requireAuth, requireRole('MANAGER', 'DIRECTOR')];
r.get('/by-token/:token', ah(c.byToken));
r.get('/free', ah(c.freeTables));
r.get('/', requireAuth, requireRole('WAITER', 'MANAGER', 'DIRECTOR'), ah(c.listTables));
r.post('/', ...mgmt, validate(v.table), ah(c.createTable));
r.patch('/:id/status', requireAuth, requireRole('WAITER', 'MANAGER', 'DIRECTOR'), validate(v.tableStatus), ah(c.setStatus));
r.patch('/:id', ...mgmt, validate(v.table.partial()), ah(c.updateTable));
r.delete('/:id', ...mgmt, ah(c.deleteTable));
export default r;
