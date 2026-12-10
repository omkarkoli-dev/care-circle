const bcrypt = require('bcryptjs');
const { getDb, runMigrations, closeDb } = require('../src/config/database');
const { generateId } = require('../src/utils/crypto');

function getArg(flag) {
  const prefix = `--${flag}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : null;
}

const fullName = getArg('name') || process.env.ADMIN_NAME;
const email = (getArg('email') || process.env.ADMIN_EMAIL || '').toLowerCase();
const password = getArg('password') || process.env.ADMIN_PASSWORD;

if (!fullName || !email || !password || password.length < 10) {
  console.error('Usage: npm run admin:create -- --name="Admin Name" --email="admin@local.test" --password="StrongPassword#123"');
  console.error('Password must be at least 10 characters.');
  process.exit(1);
}

try {
  const db = getDb();
  runMigrations(db);

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    console.error(`An account with email "${email}" already exists.`);
    process.exit(1);
  }

  const id = generateId();
  const hash = bcrypt.hashSync(password, 12);

  db.prepare(`
    INSERT INTO users (id, full_name, email, locality, password_hash, role, account_status)
    VALUES (?, ?, ?, 'Administration', ?, 'admin', 'active')
  `).run(id, fullName, email, hash);

  db.prepare(`
    INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, summary)
    VALUES (?, ?, 'ADMIN_CREATED', 'user', ?, 'Admin account provisioned via CLI script')
  `).run(generateId(), id, id);

  console.log(`Admin account created successfully for ${email}. Change the initial password after first login.`);
} finally {
  closeDb();
}
