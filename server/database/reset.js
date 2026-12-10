const fs = require('fs');
const config = require('../src/config/env');
const { getDb, closeDb } = require('../src/config/database');
const { seedDatabase } = require('./seed');

if (!process.argv.includes('--confirm')) {
  console.error('WARNING: This command deletes the local SQLite database and reloads synthetic demo data.');
  console.error('It does NOT touch your .env file or source code.');
  console.error('To proceed, run: npm --prefix server run db:reset -- --confirm');
  process.exit(1);
}

if (config.isProduction) {
  console.error('Refusing to reset database in production mode.');
  process.exit(1);
}

closeDb();
for (const suffix of ['', '-wal', '-shm']) {
  const file = `${config.databasePath}${suffix}`;
  if (fs.existsSync(file)) {
    fs.unlinkSync(file);
  }
}

const db = getDb();
seedDatabase(db);
closeDb();
console.log('Local SQLite database has been reset and re-seeded with synthetic demo data.');
