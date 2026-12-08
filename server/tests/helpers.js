import request from 'supertest';
import { createApp } from '../src/app.js';
import { runSeed } from '../prisma/seed.js';
import { prisma } from '../src/db.js';

export const app = createApp();
export const resetDb = () => runSeed({ quiet: true });

export const PHONES = {
  DIRECTOR: '+998900000001', MANAGER: '+998900000002', CHEF: '+998900000003', CHEF2: '+998900000004',
  WAITER: '+998900000005', WAITER2: '+998900000006', CUSTOMER: '+998900000010',
};
const PASS = { DIRECTOR: 'direktor123', MANAGER: 'menejer123', CHEF: 'oshpaz123', CHEF2: 'oshpaz123', WAITER: 'afitsant123', WAITER2: 'afitsant123', CUSTOMER: 'mijoz123' };

// Returns a supertest agent that keeps the auth cookie.
export async function login(role) {
  const agent = request.agent(app);
  agent.set('X-Forwarded-For', `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`);
  const res = await agent.post('/api/auth/login').send({ phone: PHONES[role], password: PASS[role] });
  if (res.status !== 200) throw new Error(`login ${role} failed: ${res.status}`);
  agent.user = res.body.user;
  return agent;
}

export async function dish(slug) {
  return prisma.menuItem.findUnique({ where: { slug } });
}
export async function freeTable() {
  return prisma.table.findFirst({ where: { status: 'FREE' }, orderBy: { number: 'asc' } });
}
export { prisma };
