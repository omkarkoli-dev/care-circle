const { getDb } = require('../server/src/config/database');
const { seedDatabase } = require('../server/database/seed');
const { createApp } = require('../server/src/app');

let cachedApp = null;

function ensureInitialized() {
  const db = getDb();
  const tableExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'hospitals'")
    .get();

  if (!tableExists) {
    seedDatabase(db);
  }
}

function getApp() {
  if (!cachedApp) {
    ensureInitialized();
    cachedApp = createApp();
  }
  return cachedApp;
}

module.exports = (req, res) => {
  const app = getApp();
  return app(req, res);
};
