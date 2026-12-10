const { getDb } = require('../config/database');

/**
 * Loads the active user from SQLite on every authenticated request.
 * Never trusts role or status flags sent by the browser.
 */
function requireAuth(req, res, next) {
  const userId = req.session?.userId;
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const db = getDb();
  const user = db
    .prepare(
      'SELECT id, full_name, email, phone, locality, role, account_status FROM users WHERE id = ?'
    )
    .get(userId);

  if (!user || user.account_status !== 'active') {
    req.session.destroy(() => {});
    return res.status(401).json({ error: 'Your session is no longer valid. Please log in again.' });
  }

  req.user = user;
  return next();
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to access this resource.' });
    }
    return next();
  };
}

function requireApprovedVolunteer(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role !== 'volunteer') {
    return res.status(403).json({ error: 'Volunteer access required.' });
  }

  const db = getDb();
  const profile = db
    .prepare('SELECT id, application_status FROM volunteer_profiles WHERE user_id = ?')
    .get(req.user.id);

  if (!profile || profile.application_status !== 'approved') {
    return res.status(403).json({
      error: 'Your volunteer account is not approved yet. Only admin-approved volunteers can access assigned tasks.',
      code: 'VOLUNTEER_NOT_APPROVED',
    });
  }

  req.volunteerProfile = profile;
  return next();
}

module.exports = {
  requireAuth,
  requireRole,
  requireApprovedVolunteer,
};
