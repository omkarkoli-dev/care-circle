const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('./env');

let dbInstance = null;

function initDatabase(customPath) {
  const dbPath = customPath || config.databasePath;
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }
  return db;
}

function getDb() {
  if (!dbInstance) {
    dbInstance = initDatabase();
  }
  return dbInstance;
}

function setDb(newDb) {
  dbInstance = newDb;
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

function runMigrations(db = getDb()) {
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);
}

module.exports = {
  initDatabase,
  getDb,
  setDb,
  closeDb,
  runMigrations,
};
