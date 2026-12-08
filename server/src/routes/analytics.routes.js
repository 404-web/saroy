import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import * as A from '../services/analyticsService.js';

const r = Router();
r.use(requireAuth);
const dir = requireRole('DIRECTOR');
const period = (req) => (['today', '7d', '30d', 'year'].includes(req.query.period) ? req.query.period : '30d');

r.get('/overview', dir, ah(async (req, res) => res.json(await A.overview(period(req)))));
r.get('/revenue-by-day', dir, ah(async (req, res) => res.json(await A.revenueByDay(Math.min(365, Number(req.query.days) || 30)))));
r.get('/revenue-by-hour', dir, ah(async (req, res) => res.json(await A.revenueByHour(period(req)))));
r.get('/by-category', dir, ah(async (req, res) => res.json(await A.byCategory(period(req)))));
r.get('/payment-methods', dir, ah(async (req, res) => res.json(await A.paymentMethods(period(req)))));
r.get('/top-dishes', dir, ah(async (req, res) => res.json(await A.topDishes(period(req), Math.min(20, Number(req.query.limit) || 10)))));
r.get('/speed', dir, ah(async (req, res) => res.json(await A.speed(Math.min(90, Number(req.query.days) || 30)))));
r.get('/warnings', dir, ah(async (_req, res) => res.json(await A.warnings())));
r.get('/shift-report', requireRole('MANAGER', 'DIRECTOR'), ah(async (_req, res) => res.json(await A.shiftReport())));
export default r;
