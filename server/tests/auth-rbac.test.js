const { describe, it, expect, afterAll } = require('vitest');
const request = require('supertest');
const { createTestContext, loginAs } = require('./setup');
const { closeDb } = require('../src/config/database');

describe('Authentication, CSRF & RBAC Security', () => {
  const { app } = createTestContext();

  afterAll(() => closeDb());

  it('rejects state-changing requests without a valid CSRF token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'asha.resident@demo.carecircle.local', password: 'ResidentDemo#2026' });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('CSRF_INVALID');
  });

  it('prevents residents from accessing admin endpoints', async () => {
    const { agent } = await loginAs(app, 'asha.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const res = await agent.get('/api/v1/admin/dashboard');
    expect(res.status).toBe(403);
  });

  it('prevents pending (unapproved) volunteers from accessing volunteer assignments', async () => {
    const { agent } = await loginAs(app, 'rohan.pending@demo.carecircle.local', 'VolunteerDemo#2026');
    const res = await agent.get('/api/v1/volunteers/assignments');
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('VOLUNTEER_NOT_APPROVED');
  });

  it('invalidates session on logout', async () => {
    const { agent, csrfToken } = await loginAs(app, 'asha.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const logoutRes = await agent.post('/api/v1/auth/logout').set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);
    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(401);
  });
});
