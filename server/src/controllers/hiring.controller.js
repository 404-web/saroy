import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { badRequest, conflict, notFound } from '../utils/httpError.js';
import { tempPassword } from '../utils/password.js';
import { emitTo } from '../socket/emit.js';
import { logAudit } from '../services/auditService.js';
import { notify, notifyRole } from '../services/notificationService.js';
import { publicUser } from './auth.controller.js';

const withCounts = { candidates: { select: { status: true } } };
const countsOf = (v) => {
  const counts = { NEW: 0, REVIEWING: 0, INTERVIEW: 0, HIRED: 0, REJECTED: 0 };
  for (const c of v.candidates ?? []) counts[c.status] += 1;
  const { candidates, ...rest } = v;
  return { ...rest, counts, candidateTotal: candidates?.length ?? 0 };
};

export async function listVacancies(req, res) {
  const isDirector = req.user?.role === 'DIRECTOR';
  const list = await prisma.vacancy.findMany({
    where: isDirector ? {} : { isOpen: true },
    include: isDirector ? withCounts : undefined,
    orderBy: { createdAt: 'desc' },
  });
  res.json(isDirector ? list.map(countsOf) : list);
}

export async function getVacancy(req, res) {
  const v = await prisma.vacancy.findUnique({ where: { id: Number(req.params.id) } });
  if (!v || (!v.isOpen && req.user?.role !== 'DIRECTOR')) throw notFound('Vakansiya topilmadi');
  res.json(v);
}

export async function createVacancy(req, res) {
  if (req.body.salaryTo < req.body.salaryFrom) throw badRequest("Maosh oralig'i noto'g'ri");
  const v = await prisma.vacancy.create({ data: req.body });
  await logAudit(req.user.id, 'VACANCY_CHANGED', 'Vacancy', v.id, { title: v.title, created: true });
  res.status(201).json(v);
}

export async function updateVacancy(req, res) {
  const v = await prisma.vacancy.update({ where: { id: Number(req.params.id) }, data: req.body });
  await logAudit(req.user.id, 'VACANCY_CHANGED', 'Vacancy', v.id, req.body);
  res.json(v);
}

export async function deleteVacancy(req, res) {
  const id = Number(req.params.id);
  if (await prisma.candidate.count({ where: { vacancyId: id } })) throw conflict("Nomzodlari bor vakansiyani o'chirib bo'lmaydi — yoping");
  await prisma.vacancy.delete({ where: { id } });
  await logAudit(req.user.id, 'VACANCY_CHANGED', 'Vacancy', id, { deleted: true });
  res.json({ ok: true });
}

async function announce(candidate) {
  const full = await prisma.candidate.findUnique({ where: { id: candidate.id }, include: { vacancy: { select: { title: true, role: true } } } });
  emitTo('role:DIRECTOR', 'candidate:new', { candidate: full });
  return full;
}

export async function apply(req, res) {
  const vacancy = await prisma.vacancy.findUnique({ where: { id: Number(req.params.id) } });
  if (!vacancy || !vacancy.isOpen) throw notFound('Vakansiya yopilgan');
  const c = await prisma.candidate.create({
    data: { ...req.body, vacancyId: vacancy.id, source: 'SITE', cvFileUrl: req.file ? `/uploads/${req.file.filename}` : null },
  });
  const full = await announce(c);
  await notifyRole('DIRECTOR', { type: 'HIRING', title: 'Yangi ariza', body: `${c.fullName} — ${vacancy.title}`, link: '/direktor/nomzodlar' });
  res.status(201).json({ id: full.id });
}

export async function listCandidates(req, res) {
  const where = {};
  if (req.query.vacancyId) where.vacancyId = Number(req.query.vacancyId);
  if (req.query.status) where.status = String(req.query.status);
  res.json(await prisma.candidate.findMany({ where, include: { vacancy: { select: { id: true, title: true, role: true } } }, orderBy: { createdAt: 'desc' } }));
}

export async function createCandidate(req, res) {
  const c = await prisma.candidate.create({ data: req.body });
  await logAudit(req.user.id, 'CANDIDATE_CREATED', 'Candidate', c.id, { fullName: c.fullName, source: c.source });
  res.status(201).json(await announce(c));
}

export async function updateCandidate(req, res) {
  const id = Number(req.params.id);
  const before = await prisma.candidate.findUnique({ where: { id } });
  if (!before) throw notFound('Nomzod topilmadi');
  const data = { ...req.body };
  if (data.interviewAt) data.interviewAt = new Date(data.interviewAt);
  if (data.status === 'HIRED' && !before.hiredUserId) delete data.status; // hiring goes through /hire
  const c = await prisma.candidate.update({ where: { id }, data, include: { vacancy: { select: { id: true, title: true, role: true } } } });
  if (data.status && data.status !== before.status) {
    await logAudit(req.user.id, 'CANDIDATE_STATUS', 'Candidate', id, { from: before.status, to: data.status, name: c.fullName });
  }
  res.json(c);
}

export async function hire(req, res) {
  const id = Number(req.params.id);
  const c = await prisma.candidate.findUnique({ where: { id } });
  if (!c) throw notFound('Nomzod topilmadi');
  if (c.hiredUserId) throw conflict('Bu nomzod allaqachon ishga olingan');
  const phone = req.body.phone ?? c.phone;
  if (await prisma.user.findUnique({ where: { phone } })) throw conflict('Bu raqam bilan akkaunt bor');
  const password = tempPassword();
  const user = await prisma.user.create({
    data: { fullName: c.fullName, phone, role: req.body.role, passwordHash: await bcrypt.hash(password, 10), hiredAt: new Date() },
  });
  const updated = await prisma.candidate.update({ where: { id }, data: { status: 'HIRED', hiredUserId: user.id }, include: { vacancy: { select: { id: true, title: true, role: true } } } });
  await logAudit(req.user.id, 'CANDIDATE_HIRED', 'Candidate', id, { userId: user.id, role: user.role });
  await notify(user.id, { type: 'SYSTEM', title: 'Saroy jamoasiga xush kelibsiz!', body: "Birinchi ish kuningizga omad. Ballar tizimi bilan tanishib chiqing." });
  res.status(201).json({ candidate: updated, user: publicUser(user), tempPassword: password });
}

// hh.uz and OLX index Russian titles, so default keywords are Russian (editable in the UI).
const KEYWORDS = { WAITER: 'официант', CHEF: 'повар', MANAGER: 'менеджер ресторана', OTHER: 'бариста' };

export async function searchLinks(req, res) {
  const v = await prisma.vacancy.findUnique({ where: { id: Number(req.params.id) } });
  if (!v) throw notFound('Vakansiya topilmadi');
  const city = String(req.query.city || 'Toshkent').slice(0, 40);
  const q = String(req.query.q || KEYWORDS[v.role] || v.title).slice(0, 60);
  const enc = encodeURIComponent;
  res.json({
    q, city,
    links: [
      { site: 'hh.uz', label: 'Rezyumelar bazasi', description: 'Ish qidirayotgan mutaxassislar rezyumelari', url: `https://hh.uz/search/resume?text=${enc(`${q} ${city}`)}` },
      { site: 'hh.uz', label: 'Raqobatchilar vakansiyalari', description: 'Bozordagi maoshlarni solishtirish uchun', url: `https://hh.uz/search/vacancy?text=${enc(q)}` },
      { site: 'OLX.uz', label: "Ish bo'limi", description: "E'lonlar orasidan nomzod topish", url: `https://www.olx.uz/rabota/q-${enc(q.trim().replace(/\s+/g, '-'))}/` },
      { site: 'LinkedIn', label: 'Odamlar', description: 'Professional profillar', url: `https://www.linkedin.com/search/results/people/?keywords=${enc(`${q} ${city}`)}` },
      { site: 'Google', label: 'Rezyume qidiruvi', description: "Internetdagi barcha manbalar bo'yicha", url: `https://www.google.com/search?q=${enc(`${q} rezyume ${city}`)}` },
    ],
    telegramHint: `${q} ${city} ish`,
  });
}
