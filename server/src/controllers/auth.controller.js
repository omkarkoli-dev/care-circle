const bcrypt = require('bcryptjs');
const { getDb } = require('../config/database');
const { generateId, generateCsrfToken } = require('../utils/crypto');
const { logAudit } = require('../services/audit.service');

function sanitizeUser(user, volunteerProfile = null) {
  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    locality: user.locality,
    role: user.role,
    account_status: user.account_status,
    volunteer_status: volunteerProfile ? volunteerProfile.application_status : null,
  };
}

function getCsrfToken(req, res) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = generateCsrfToken();
  }
  res.json({ csrfToken: req.session.csrfToken });
}

async function registerResident(req, res, next) {
  try {
    const db = getDb();
    const { full_name, email, phone, locality, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const cleanPhone = phone && phone.trim() ? phone.trim() : null;

    const existing = db
      .prepare('SELECT id FROM users WHERE email = ? OR (phone IS NOT NULL AND phone = ?)')
      .get(normalizedEmail, cleanPhone);

    if (existing) {
      return res.status(409).json({
        error: 'An account with this email or phone number already exists.',
      });
    }

    const id = generateId();
    const passwordHash = await bcrypt.hash(password, 12);

    // Role is strictly 'resident' — never trust role from client input
    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, locality, password_hash, role, account_status)
      VALUES (?, ?, ?, ?, ?, ?, 'resident', 'active')
    `).run(id, full_name, normalizedEmail, cleanPhone, locality || null, passwordHash);

    logAudit({
      actorUserId: id,
      action: 'RESIDENT_REGISTERED',
      entityType: 'user',
      entityId: id,
      summary: 'New resident account registered',
    });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = id;
      req.session.csrfToken = generateCsrfToken();
      const user = db
        .prepare('SELECT id, full_name, email, phone, locality, role, account_status FROM users WHERE id = ?')
        .get(id);
      return res.status(201).json({
        user: sanitizeUser(user),
        csrfToken: req.session.csrfToken,
      });
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const db = getDb();
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
    const genericError = 'Invalid email or password.';

    if (!user || user.account_status !== 'active') {
      // Constant-time-ish dummy comparison to avoid user enumeration timing leaks
      await bcrypt.compare(password, '$2a$12$C6UzMDM.H6dfI/f/IKxGhu6S3x6C8fP8kS6H9gY3l1q9o2kG6a0yK');
      return res.status(401).json({ error: genericError });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: genericError });
    }

    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);

    const volunteerProfile =
      user.role === 'volunteer'
        ? db.prepare('SELECT application_status FROM volunteer_profiles WHERE user_id = ?').get(user.id)
        : null;

    // Regenerate session to prevent session fixation
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = user.id;
      req.session.csrfToken = generateCsrfToken();
      return res.json({
        user: sanitizeUser(user, volunteerProfile),
        csrfToken: req.session.csrfToken,
      });
    });
  } catch (err) {
    return next(err);
  }
}

function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('carecircle.sid');
    return res.json({ message: 'Logged out successfully.' });
  });
}

function getMe(req, res) {
  const db = getDb();
  const volunteerProfile =
    req.user.role === 'volunteer'
      ? db.prepare('SELECT application_status, locality, availability FROM volunteer_profiles WHERE user_id = ?').get(req.user.id)
      : null;

  res.json({
    user: sanitizeUser(req.user, volunteerProfile),
    csrfToken: req.session.csrfToken,
  });
}

function updateProfile(req, res) {
  const db = getDb();
  const { full_name, phone, locality } = req.body;
  const cleanPhone = phone && phone.trim() ? phone.trim() : null;

  if (cleanPhone) {
    const conflict = db
      .prepare('SELECT id FROM users WHERE phone = ? AND id != ?')
      .get(cleanPhone, req.user.id);
    if (conflict) {
      return res.status(409).json({ error: 'That phone number is already associated with another account.' });
    }
  }

  db.prepare(`
    UPDATE users
    SET full_name = ?, phone = ?, locality = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(full_name, cleanPhone, locality || null, req.user.id);

  const updated = db
    .prepare('SELECT id, full_name, email, phone, locality, role, account_status FROM users WHERE id = ?')
    .get(req.user.id);

  const volunteerProfile =
    updated.role === 'volunteer'
      ? db.prepare('SELECT application_status FROM volunteer_profiles WHERE user_id = ?').get(updated.id)
      : null;

  return res.json({ user: sanitizeUser(updated, volunteerProfile) });
}

async function changePassword(req, res, next) {
  try {
    const db = getDb();
    const { current_password, new_password } = req.body;
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);

    const valid = await bcrypt.compare(current_password, row.password_hash);
    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(new_password, 12);
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      newHash,
      req.user.id
    );

    logAudit({
      actorUserId: req.user.id,
      action: 'PASSWORD_CHANGED',
      entityType: 'user',
      entityId: req.user.id,
      summary: 'User updated their password',
    });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = req.user.id;
      req.session.csrfToken = generateCsrfToken();
      return res.json({
        message: 'Password updated successfully.',
        csrfToken: req.session.csrfToken,
      });
    });
  } catch (err) {
    return next(err);
  }
}

function deactivateAccount(req, res, next) {
  const db = getDb();
  if (req.user.role === 'admin') {
    return res.status(400).json({ error: 'Admin accounts cannot be self-deactivated via this endpoint.' });
  }
  db.prepare("UPDATE users SET account_status = 'deactivated', updated_at = datetime('now') WHERE id = ?").run(
    req.user.id
  );
  logAudit({
    actorUserId: req.user.id,
    action: 'ACCOUNT_DEACTIVATED',
    entityType: 'user',
    entityId: req.user.id,
    summary: 'User deactivated their own account',
  });
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('carecircle.sid');
    return res.json({ message: 'Your account has been deactivated.' });
  });
}

module.exports = {
  getCsrfToken,
  registerResident,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  deactivateAccount,
};
