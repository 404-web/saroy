// Promo codes: the manager creates them, the customer types one in the cart, the server alone
// decides the discount (the client only previews it). Usage is counted when the order is created.
import { prisma } from '../db.js';
import { badRequest, notFound } from '../utils/httpError.js';
import { roundTo100, formatSum } from '../utils/money.js';

export const normalizeCode = (code) => String(code ?? '').trim().toUpperCase();

export function discountFor(promo, subtotal) {
  const raw = promo.kind === 'PERCENT' ? roundTo100((subtotal * promo.value) / 100) : promo.value;
  return Math.max(0, Math.min(raw, subtotal)); // never more than the food itself
}

export const promoLabel = (p) => (p.kind === 'PERCENT' ? `−${p.value}%` : `−${formatSum(p.value)}`);

// Returns { promo, discount } or throws a 400 with a human reason.
// `countUsage: false` is for re-pricing an order that already used the code.
export async function resolvePromo(code, subtotal, { tx = prisma, countUsage = true, now = new Date() } = {}) {
  const promo = await tx.promo.findUnique({ where: { code: normalizeCode(code) } });
  if (!promo || !promo.isActive) throw badRequest('Bunday promokod yo\'q');
  if (promo.validUntil && promo.validUntil < now) throw badRequest('Promokod muddati tugagan');
  if (countUsage && promo.maxUses != null && promo.used >= promo.maxUses) throw badRequest('Promokod limiti tugagan');
  if (subtotal < promo.minSubtotal) throw badRequest(`Promokod ${formatSum(promo.minSubtotal)} dan katta buyurtmaga ishlaydi`);
  return { promo, discount: discountFor(promo, subtotal) };
}

// Atomic usage increment: two customers can't both take the last use.
export async function consumePromo(promo, tx) {
  const where = { id: promo.id, ...(promo.maxUses != null && { used: { lt: promo.maxUses } }) };
  const res = await tx.promo.updateMany({ where, data: { used: { increment: 1 } } });
  if (res.count === 0) throw badRequest('Promokod limiti tugagan');
}

export const listPromos = () => prisma.promo.findMany({ orderBy: { createdAt: 'desc' } });

export async function createPromo(data) {
  const code = normalizeCode(data.code);
  if (await prisma.promo.findUnique({ where: { code } })) throw badRequest('Bunday kod allaqachon bor');
  return prisma.promo.create({ data: { ...data, code } });
}

export async function updatePromo(id, data) {
  const promo = await prisma.promo.findUnique({ where: { id } });
  if (!promo) throw notFound('Promokod topilmadi');
  return prisma.promo.update({ where: { id }, data });
}
