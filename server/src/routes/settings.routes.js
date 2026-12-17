import { Router } from 'express';
import { ah, forbidden } from '../utils/httpError.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { v } from '../validators/index.js';
import { demoLockOn } from '../utils/demoLock.js';
import { getSettings, updateSettings } from '../services/settingsService.js';
import { logAudit } from '../services/auditService.js';
import { emitTo } from '../socket/emit.js';

const r = Router();

// Public: the menu, header, cart and receipt need the name and the service fee before login.
r.get('/', ah(async (_req, res) => res.json(await getSettings())));

r.put('/', requireAuth, requireRole('DIRECTOR'), validate(v.settings), ah(async (req, res) => {
  // On the public demo anyone can sign in as director — the brand must stay intact for the next visitor.
  if (demoLockOn()) throw forbidden("Ochiq demoda sozlamalar qulflangan — o'z serveringizda o'zgartiring");
  const settings = await updateSettings(req.body);
  await logAudit(req.user.id, 'SETTINGS_UPDATED', 'Setting', null, req.body);
  emitTo(['public'], 'settings:updated', { settings });
  res.json(settings);
}));

export default r;
