import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/orders.controller.js';

const r = Router();
r.use(requireAuth);
const mgmt = requireRole('MANAGER', 'DIRECTOR');

r.post('/', requireRole('CUSTOMER', 'WAITER'), validate(v.createOrder), ah(c.create));
r.get('/my', requireRole('CUSTOMER'), ah(c.my));
r.get('/active', requireRole('WAITER', 'CHEF', 'MANAGER', 'DIRECTOR'), ah(c.active));
r.get('/', mgmt, validate(v.ordersQuery, 'query'), ah(c.list));
r.get('/mine-staff', requireRole('WAITER', 'CHEF', 'MANAGER'), ah(c.mineStaff));
r.get('/:id', ah(c.getOne));
r.get('/:id/receipt', ah(c.receipt));
r.patch('/:id/items', mgmt, validate(v.orderItems), ah(c.editItems));
r.post('/:id/send-to-kitchen', mgmt, validate(v.waiter), ah(c.sendToKitchen));
r.post('/:id/reassign-waiter', mgmt, validate(v.waiter), ah(c.reassign));
r.post('/:id/start-cooking', requireRole('CHEF'), ah(c.startCooking));
r.patch('/:id/items/:itemId/status', requireRole('CHEF'), validate(v.itemStatus), ah(c.itemStatus));
r.post('/:id/ready', requireRole('CHEF'), ah(c.ready));
r.post('/:id/served', requireRole('WAITER', 'MANAGER', 'DIRECTOR'), ah(c.served));
r.post('/:id/cancel', requireRole('CUSTOMER', 'MANAGER', 'DIRECTOR'), validate(v.cancel), ah(c.cancel));
r.post('/:id/call-waiter', requireRole('CUSTOMER'), ah(c.callWaiter));
export default r;
