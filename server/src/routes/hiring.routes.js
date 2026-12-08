import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ah } from '../utils/httpError.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { uploadCv } from '../middleware/upload.js';
import { v } from '../validators/index.js';
import { config } from '../config.js';
import * as c from '../controllers/hiring.controller.js';

const applyLimiter = rateLimit({
  windowMs: 60 * 60_000, max: config.isTest ? 1000 : 5, standardHeaders: true, legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: { code: 'RATE_LIMIT', message: "Juda ko'p ariza. Keyinroq urinib ko'ring" } }),
});

const r = Router();
const dir = [requireAuth, requireRole('DIRECTOR')];
r.get('/vacancies', optionalAuth, ah(c.listVacancies));
r.get('/vacancies/:id', optionalAuth, ah(c.getVacancy));
r.post('/vacancies', ...dir, validate(v.vacancy), ah(c.createVacancy));
r.patch('/vacancies/:id', ...dir, validate(v.vacancy.partial()), ah(c.updateVacancy));
r.delete('/vacancies/:id', ...dir, ah(c.deleteVacancy));
r.post('/vacancies/:id/apply', applyLimiter, uploadCv, validate(v.apply), ah(c.apply));
r.get('/vacancies/:id/search-links', ...dir, ah(c.searchLinks));
r.get('/candidates', ...dir, ah(c.listCandidates));
r.post('/candidates', ...dir, validate(v.candidate), ah(c.createCandidate));
r.patch('/candidates/:id', ...dir, validate(v.candidateUpdate), ah(c.updateCandidate));
r.post('/candidates/:id/hire', ...dir, validate(v.hire), ah(c.hire));
export default r;
