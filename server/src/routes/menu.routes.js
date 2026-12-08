import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { uploadDishPhoto } from '../middleware/upload.js';
import { v } from '../validators/index.js';
import * as c from '../controllers/menu.controller.js';

const r = Router();
const mgmt = [requireAuth, requireRole('MANAGER', 'DIRECTOR')];

r.get('/public-stats', ah(c.publicStats));
r.get('/categories', optionalAuth, ah(c.listCategories));
r.post('/categories', ...mgmt, validate(v.category), ah(c.createCategory));
r.post('/categories/reorder', ...mgmt, validate(v.reorder), ah(c.reorderCategories));
r.patch('/categories/:id', ...mgmt, validate(v.category.partial()), ah(c.updateCategory));
r.delete('/categories/:id', ...mgmt, ah(c.deleteCategory));

r.get('/menu', optionalAuth, validate(v.menuQuery, 'query'), ah(c.listMenu));
r.get('/menu/:slug', ah(c.getMenuItem));
r.post('/menu', ...mgmt, uploadDishPhoto, (req, _res, next) => { if (req.file) req.body.imageUrl = 'upload'; next(); }, validate(v.menuItem), ah(c.createMenuItem));
r.patch('/menu/:id', ...mgmt, uploadDishPhoto, validate(v.menuItem.partial()), ah(c.updateMenuItem));
r.patch('/menu/:id/availability', requireAuth, requireRole('CHEF', 'MANAGER', 'DIRECTOR'), validate(v.availability), ah(c.setAvailability));
r.delete('/menu/:id', ...mgmt, ah(c.deleteMenuItem));
export default r;
