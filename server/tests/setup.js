process.env.NODE_ENV = 'test';
const request = require('supertest');
const { initDatabase, setDb, closeDb } = require('../src/config/database');
const { seedDatabase } = require('../database/seed');
const { createApp } = require('../src/app');

function createTestContext() {
  closeDb();
  const db = initDatabase(':memory:');
  setDb(db);
  seedDatabase(db);
  const app = createApp();
  return { db, app };
}

async function loginAs(app, email, password) {
  const agent = request.agent(app);
  const tokenRes = await agent.get('/api/v1/auth/csrf-token');
  const csrf = tokenRes.body.csrfToken;
  const loginRes = await agent
    .post('/api/v1/auth/login')
    .set('X-CSRF-Token', csrf)
    .send({ email, password });
  return {
    agent,
    csrfToken: loginRes.body.csrfToken || csrf,
    res: loginRes,
  };
}

module.exports = { createTestContext, loginAs };
