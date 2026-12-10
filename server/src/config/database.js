const fs = require('fs');
const path = require('path');
const config = require('./env');

function createDatabase(dbPath) {
  try {
    const BetterSqlite3 = require('better-sqlite3');
    return new BetterSqlite3(dbPath);
  } catch (_err) {
    // Fallback to Node.js built-in node:sqlite (Node 22.5+ / 26+) when native bindings are unavailable
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(dbPath);
    const origPrepare = db.prepare.bind(db);
    db.prepare = (sql, options = {}) =>
      origPrepare(sql, { allowUnknownNamedParameters: true, ...options });
    db.pragma = (statement) => db.exec(`PRAGMA ${statement};`);
    db.transaction = (fn) => (...args) => {
      db.exec('BEGIN');
      try {
        const result = fn(...args);
        db.exec('COMMIT');
        return result;
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    };
    return db;
  }
}

let dbInstance = null;

function initDatabase(customPath) {
  const dbPath = customPath || config.databasePath;
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = createDatabase(dbPath);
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
