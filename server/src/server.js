const config = require('./config/env');
const { getDb } = require('./config/database');
const { seedDatabase } = require('../database/seed');
const { createApp } = require('./app');

function ensureInitialized() {
  const db = getDb();
  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'hospitals'")
    .get();

  if (!tableExists) {
    seedDatabase(db);
  }
}

ensureInitialized();
const app = createApp();

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`CareCircle API running at http://localhost:${config.port}/api/v1`);
  });
}

module.exports = app;
