import { prisma } from '../db.js';

export const codeFromNumber = (n) => `S-${String(n).padStart(4, '0')}`;

export async function nextOrderCode(tx = prisma) {
  const last = await tx.order.findFirst({ orderBy: { id: 'desc' }, select: { code: true } });
  const n = last ? Number(last.code.slice(2)) + 1 : 1;
  return codeFromNumber(n);
}
