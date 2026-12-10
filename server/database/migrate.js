const { getDb, runMigrations, closeDb } = require('../src/config/database');

try {
  const db = getDb();
  runMigrations(db);
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((r) => r.name);
  console.log('CareCircle migrations applied successfully.');
  console.log('Tables:', tables.join(', '));
} finally {
  closeDb();
}
