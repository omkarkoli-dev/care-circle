const { getDb } = require('../config/database');
const { generateId } = require('../utils/crypto');

/**
 * Records non-sensitive operational audit events.
 * NEVER pass passwords, session IDs, tokens, OTPs, or sensitive personal data.
 */
function logAudit({ actorUserId = null, action, entityType, entityId = null, summary = null }) {
  const db = getDb();
  db.prepare(`
    INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, summary)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(generateId(), actorUserId, action, entityType, entityId, summary);
}

module.exports = { logAudit };
