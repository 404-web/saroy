import { Router } from 'express';
import { ah } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import { createPromo, listPromos, promoLabel, resolvePromo, updatePromo } from '../services/promoService.js';
import { logAudit } from '../services/auditService.js';

const r = Router();
r.use(requireAuth);

// Cart preview. The real discount is computed again when the order is created.
r.post('/check', validate(v.promoCheck), ah(async (req, res) => {
  const { promo, discount } = await resolvePromo(req.body.code, req.body.subtotal);
  res.json({ code: promo.code, discount, label: promoLabel(promo) });
}));

const mgmt = requireRole('MANAGER', 'DIRECTOR');
r.get('/', mgmt, ah(async (_req, res) => res.json(await listPromos())));
r.post('/', mgmt, validate(v.promo), ah(async (req, res) => {
  const promo = await createPromo(req.body);
  await logAudit(req.user.id, 'PROMO_CREATED', 'Promo', promo.id, { code: promo.code });
  res.status(201).json(promo);
}));
r.patch('/:id', mgmt, validate(v.promoUpdate), ah(async (req, res) => {
  const promo = await updatePromo(Number(req.params.id), req.body);
  await logAudit(req.user.id, 'PROMO_UPDATED', 'Promo', promo.id, req.body);
  res.json(promo);
}));

export default r;
