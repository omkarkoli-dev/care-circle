const { getDb } = require('../config/database');
const { generateId, generatePublicReference } = require('../utils/crypto');
const { logAudit } = require('../services/audit.service');

function createRequest(req, res) {
  const db = getDb();
  const {
    category,
    description,
    locality,
    preferred_contact_method,
    preferred_time,
    contact_phone,
  } = req.body;

  const effectivePhone =
    contact_phone && contact_phone.trim() ? contact_phone.trim() : req.user.phone || null;

  if (preferred_contact_method === 'phone' && !effectivePhone) {
    return res.status(400).json({
      error: 'Please provide a contact phone number when selecting Phone as your preferred contact method.',
      fieldErrors: { contact_phone: 'Contact phone number is required for phone contact.' },
    });
  }

  const requestId = generateId();
  const publicRef = generatePublicReference();

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO assistance_requests (
        id, public_reference, resident_user_id, category, description, locality,
        preferred_contact_method, preferred_time, contact_phone, consent_accepted, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'pending_review')
    `).run(
      requestId,
      publicRef,
      req.user.id,
      category,
      description,
      locality,
      preferred_contact_method,
      preferred_time || null,
      effectivePhone
    );

    db.prepare(`
      INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
      VALUES (?, ?, ?, NULL, 'pending_review', 'Request submitted by resident for review.')
    `).run(generateId(), requestId, req.user.id);
  });

  tx();

  logAudit({
    actorUserId: req.user.id,
    action: 'REQUEST_CREATED',
    entityType: 'assistance_request',
    entityId: requestId,
    summary: `Assistance request ${publicRef} created`,
  });

  const created = db.prepare('SELECT * FROM assistance_requests WHERE id = ?').get(requestId);
  return res.status(201).json({ request: created });
}

function listMyRequests(req, res) {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT id, public_reference, category, description, locality,
             preferred_contact_method, preferred_time, status, created_at, updated_at, closed_at
      FROM assistance_requests
      WHERE resident_user_id = ?
      ORDER BY created_at DESC
    `)
    .all(req.user.id);

  res.json({ requests: rows });
}

function getMyRequestDetail(req, res) {
  const db = getDb();
  const request = db
    .prepare('SELECT * FROM assistance_requests WHERE id = ? AND resident_user_id = ?')
    .get(req.params.id, req.user.id);

  if (!request) {
    return res.status(404).json({ error: 'Assistance request not found.' });
  }

  const history = db
    .prepare(`
      SELECT h.id, h.old_status, h.new_status, h.safe_note, h.created_at, u.role AS changed_by_role
      FROM request_status_history h
      JOIN users u ON u.id = h.changed_by_user_id
      WHERE h.request_id = ?
      ORDER BY h.created_at ASC
    `)
    .all(request.id);

  // Only show assigned volunteer's first name/display name — never private contact details
  const assignment = db
    .prepare(`
      SELECT a.assignment_status, a.assigned_at, u.full_name AS volunteer_name
      FROM assignments a
      JOIN users u ON u.id = a.volunteer_user_id
      WHERE a.request_id = ? AND a.assignment_status != 'declined'
      ORDER BY a.assigned_at DESC
      LIMIT 1
    `)
    .get(request.id);

  return res.json({
    request,
    assignment: assignment || null,
    history,
  });
}

function cancelMyRequest(req, res) {
  const db = getDb();
  const request = db
    .prepare('SELECT id, status FROM assistance_requests WHERE id = ? AND resident_user_id = ?')
    .get(req.params.id, req.user.id);

  if (!request) {
    return res.status(404).json({ error: 'Assistance request not found.' });
  }

  if (['completed', 'cancelled', 'rejected'].includes(request.status)) {
    return res.status(400).json({ error: 'This request is already closed and cannot be cancelled.' });
  }

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE assistance_requests
      SET status = 'cancelled', closed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(request.id);

    db.prepare(`
      INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
      VALUES (?, ?, ?, ?, 'cancelled', 'Cancelled by resident.')
    `).run(generateId(), request.id, req.user.id, request.status);
  });
  tx();

  return res.json({ message: 'Request cancelled successfully.' });
}

module.exports = {
  createRequest,
  listMyRequests,
  getMyRequestDetail,
  cancelMyRequest,
};
