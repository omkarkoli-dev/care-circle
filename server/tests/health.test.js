import { describe, it, expect, afterAll } from 'vitest';
const request = require('supertest');
const { createTestContext } = require('./setup');
const { closeDb } = require('../src/config/database');

describe('Health & Public Reference Endpoints', () => {
  const { app } = createTestContext();

  afterAll(() => closeDb());

  it('responds ok on GET /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('lists seeded verified hospitals and supports search/filter safely', async () => {
    const res = await request(app).get('/api/v1/hospitals?type=clinic');
    expect(res.status).toBe(200);
    expect(res.body.hospitals.length).toBeGreaterThan(0);
    expect(res.body.hospitals.every((h) => h.facility_type === 'clinic')).toBe(true);
    expect(res.body.hospitals[0].verified_at).toBeTruthy();
  });

  it('treats SQL injection-like search strings safely as data', async () => {
    const res = await request(app).get("/api/v1/hospitals?q=' OR '1'='1");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.hospitals)).toBe(true);
    expect(res.body.hospitals.length).toBe(0);
  });

  it('returns schemes, helplines, and wellness articles', async () => {
    const [schemes, helplines, articles] = await Promise.all([
      request(app).get('/api/v1/schemes'),
      request(app).get('/api/v1/helplines'),
      request(app).get('/api/v1/articles'),
    ]);
    expect(schemes.status).toBe(200);
    expect(schemes.body.schemes.length).toBeGreaterThan(0);
    expect(helplines.status).toBe(200);
    expect(helplines.body.helplines.some((h) => h.phone_number === '112')).toBe(true);
    expect(articles.status).toBe(200);
    expect(articles.body.articles.length).toBeGreaterThan(0);
  });

  it('supports unified global search across hospitals, schemes, helplines, and articles', async () => {
    const emptyRes = await request(app).get('/api/v1/search');
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.totalCount).toBe(0);

    const schemeRes = await request(app).get('/api/v1/search?q=Ayushman');
    expect(schemeRes.status).toBe(200);
    expect(schemeRes.body.results.schemes.length).toBeGreaterThan(0);
    expect(schemeRes.body.totalCount).toBeGreaterThan(0);
  });
});
