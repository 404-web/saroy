import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, login, resetDb } from './helpers.js';

beforeAll(resetDb);

describe('auth', () => {
  it('registers a customer and logs in automatically', async () => {
    const agent = request.agent(app).set('X-Forwarded-For', '10.1.1.1');
    const res = await agent.post('/api/auth/register').send({ fullName: 'Yangi Mijoz', phone: '+998931234567', password: 'secret12' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('CUSTOMER');
    expect(res.headers['set-cookie'][0]).toMatch(/saroy_token=.*HttpOnly/i);
    const me = await agent.get('/api/auth/me');
    expect(me.body.user.phone).toBe('+998931234567');
    expect(me.body.serverNow).toBeTypeOf('number');
  });

  it('rejects duplicate phone and invalid phone', async () => {
    const r1 = await request(app).post('/api/auth/register').set('X-Forwarded-For', '10.1.1.2').send({ fullName: 'Ikki', phone: '+998931234567', password: 'secret12' });
    expect(r1.status).toBe(409);
    const r2 = await request(app).post('/api/auth/register').set('X-Forwarded-For', '10.1.1.3').send({ fullName: 'Uch', phone: '901234567', password: 'secret12' });
    expect(r2.status).toBe(400);
    expect(r2.body.error.code).toBe('VALIDATION');
  });

  it('login success and failure', async () => {
    const agent = await login('DIRECTOR');
    expect(agent.user.role).toBe('DIRECTOR');
    const bad = await request(app).post('/api/auth/login').set('X-Forwarded-For', '10.1.1.4').send({ phone: '+998900000001', password: 'wrong' });
    expect(bad.status).toBe(401);
    expect(bad.body.error.message).toBe("Telefon yoki parol noto'g'ri");
  });

  it('logout clears the session', async () => {
    const agent = await login('CUSTOMER');
    await agent.post('/api/auth/logout').expect(200);
    const me = await agent.get('/api/auth/me');
    expect(me.body.user).toBeNull();
  });

  it('rate-limits login to 10 per minute per IP', async () => {
    const codes = [];
    for (let i = 0; i < 11; i++) {
      const r = await request(app).post('/api/auth/login').set('X-Forwarded-For', '10.9.9.9').send({ phone: '+998900000001', password: 'nope' });
      codes.push(r.status);
    }
    expect(codes.slice(0, 10).every((c) => c === 401)).toBe(true);
    expect(codes[10]).toBe(429);
  });
});
