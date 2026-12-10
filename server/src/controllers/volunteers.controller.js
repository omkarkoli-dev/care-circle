const bcrypt = require('bcryptjs');
const { getDb } = require('../config/database');
const { generateId, generateCsrfToken } = require('../utils/crypto');
const { logAudit } = require('../services/audit.service');

const VALID_VOLUNTEER_TRANSITIONS = {
  assigned: ['accepted', 'in_progress', 'declined', 'concern_reported'],
  accepted: ['in_progress', 'completed', 'concern_reported'],
  in_progress: ['completed', 'concern_reported'],
  completed: [],
  declined: [],
  concern_reported: [],
};

async function applyAsVolunteer(req, res, next) {
  try {
    const db = getDb();
    const {
      full_name,
      email,
      phone,
      locality,
      password,
      skills_categories,
      availability,
      motivation,
    } = req.body;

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

    const userId = generateId();
    const profileId = generateId();
    const passwordHash = await bcrypt.hash(password, 12);

    // New volunteers ALWAYS start as 'pending' — only an admin can approve
    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO users (id, full_name, email, phone, locality, password_hash, role, account_status)
        VALUES (?, ?, ?, ?, ?, ?, 'volunteer', 'active')
      `).run(userId, full_name, normalizedEmail, cleanPhone, locality, passwordHash);

      db.prepare(`
        INSERT INTO volunteer_profiles (
          id, user_id, locality, skills_categories_json, availability, motivation,
          consent_accepted, application_status
        ) VALUES (?, ?, ?, ?, ?, ?, 1, 'pending')
      `).run(
        profileId,
        userId,
        locality,
        JSON.stringify(skills_categories),
        availability,
        motivation
      );
    });
    tx();

    logAudit({
      actorUserId: userId,
      action: 'VOLUNTEER_APPLIED',
      entityType: 'volunteer_profile',
      entityId: profileId,
      summary: 'New volunteer application submitted (pending admin review)',
    });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = userId;
      req.session.csrfToken = generateCsrfToken();
      return res.status(201).json({
        message: 'Volunteer application submitted! An administrator will review your application before you can accept tasks.',
        user: {
          id: userId,
          full_name,
          email: normalizedEmail,
          phone: cleanPhone,
          locality,
          role: 'volunteer',
          volunteer_status: 'pending',
        },
        csrfToken: req.session.csrfToken,
      });
    });
  } catch (err) {
    return next(err);
  }
}

function getVolunteerProfile(req, res) {
  const db = getDb();
  const profile = db
    .prepare('SELECT * FROM volunteer_profiles WHERE user_id = ?')
    .get(req.user.id);

  if (!profile) {
    return res.status(404).json({ error: 'Volunteer profile not found.' });
  }

  return res.json({
    profile: {
      ...profile,
      skills_categories: JSON.parse(profile.skills_categories_json || '[]'),
    },
  });
}

function listMyAssignments(req, res) {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT
        a.id AS assignment_id,
        a.assignment_status,
        a.assigned_at,
        a.accepted_at,
        a.completed_at,
        r.id AS request_id,
        r.public_reference,
        r.category,
        r.description,
        r.locality,
        r.preferred_contact_method,
        r.preferred_time,
        r.status AS request_status,
        u.full_name AS resident_name
      FROM assignments a
      JOIN assistance_requests r ON r.id = a.request_id
      JOIN users u ON u.id = r.resident_user_id
      WHERE a.volunteer_user_id = ?
      ORDER BY a.assigned_at DESC
    `)
    .all(req.user.id);

  res.json({ assignments: rows });
}

function getAssignmentDetail(req, res) {
  const db = getDb();
  const assignment = db
    .prepare(`
      SELECT
        a.id AS assignment_id,
        a.assignment_status,
        a.assigned_at,
        a.accepted_at,
        a.completed_at,
        r.id AS request_id,
        r.public_reference,
        r.category,
        r.description,
        r.locality,
        r.preferred_contact_method,
        r.preferred_time,
        r.contact_phone,
        r.status AS request_status,
        u.full_name AS resident_name,
        u.email AS resident_email
      FROM assignments a
      JOIN assistance_requests r ON r.id = a.request_id
      JOIN users u ON u.id = r.resident_user_id
      WHERE a.id = ? AND a.volunteer_user_id = ?
    `)
    .get(req.params.id, req.user.id);

  if (!assignment) {
    return res.status(404).json({ error: 'Assigned task not found.' });
  }

  // Share ONLY minimum necessary contact info based on resident's chosen method
  const isActive = ['assigned', 'accepted', 'in_progress'].includes(assignment.assignment_status);
  const minimalContact = isActive
    ? {
        method: assignment.preferred_contact_method,
        value:
          assignment.preferred_contact_method === 'phone'
            ? assignment.contact_phone
            : assignment.resident_email,
      }
    : null;

  const history = db
    .prepare(`
      SELECT h.id, h.old_status, h.new_status, h.safe_note, h.created_at, u.role AS changed_by_role
      FROM request_status_history h
      JOIN users u ON u.id = h.changed_by_user_id
      WHERE h.request_id = ?
      ORDER BY h.created_at ASC
    `)
    .all(assignment.request_id);

  return res.json({
    assignment: {
      assignment_id: assignment.assignment_id,
      assignment_status: assignment.assignment_status,
      assigned_at: assignment.assigned_at,
      accepted_at: assignment.accepted_at,
      completed_at: assignment.completed_at,
      request_id: assignment.request_id,
      public_reference: assignment.public_reference,
      category: assignment.category,
      description: assignment.description,
      locality: assignment.locality,
      preferred_contact_method: assignment.preferred_contact_method,
      preferred_time: assignment.preferred_time,
      request_status: assignment.request_status,
      resident_name: assignment.resident_name,
      resident_contact: minimalContact,
    },
    history,
  });
}

function updateAssignmentStatus(req, res) {
  const db = getDb();
  const { status, safe_note } = req.body;

  const row = db
    .prepare(`
      SELECT a.*, r.status AS current_request_status
      FROM assignments a
      JOIN assistance_requests r ON r.id = a.request_id
      WHERE a.id = ? AND a.volunteer_user_id = ?
    `)
    .get(req.params.id, req.user.id);

  if (!row) {
    return res.status(404).json({ error: 'Assigned task not found.' });
  }

  const allowedNext = VALID_VOLUNTEER_TRANSITIONS[row.assignment_status] || [];
  if (!allowedNext.includes(status)) {
    return res.status(400).json({
      error: `Cannot transition assignment from "${row.assignment_status}" to "${status}".`,
    });
  }

  let nextRequestStatus = row.current_request_status;
  let noteText = safe_note || '';
  if (status === 'accepted') {
    nextRequestStatus = 'assigned';
    noteText = noteText || 'Volunteer accepted the assignment.';
  } else if (status === 'in_progress') {
    nextRequestStatus = 'in_progress';
    noteText = noteText || 'Volunteer started working on this request.';
  } else if (status === 'completed') {
    nextRequestStatus = 'completed';
    noteText = noteText || 'Volunteer marked this assistance request as completed.';
  } else if (status === 'declined') {
    nextRequestStatus = 'approved';
    noteText = noteText || 'Volunteer declined assignment; returned to admin queue.';
  } else if (status === 'concern_reported') {
    nextRequestStatus = 'pending_review';
    noteText = noteText || 'Volunteer reported a concern for admin review.';
  }

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE assignments
      SET assignment_status = ?,
          accepted_at = CASE WHEN ? = 'accepted' THEN datetime('now') ELSE accepted_at END,
          completed_at = CASE WHEN ? = 'completed' THEN datetime('now') ELSE completed_at END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(status, status, status, row.id);

    db.prepare(`
      UPDATE assistance_requests
      SET status = ?,
          concern_flagged = CASE WHEN ? = 'concern_reported' THEN 1 ELSE concern_flagged END,
          closed_at = CASE WHEN ? = 'completed' THEN datetime('now') ELSE closed_at END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(nextRequestStatus, status, status, row.request_id);

    db.prepare(`
      INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(generateId(), row.request_id, req.user.id, row.current_request_status, nextRequestStatus, noteText);
  });
  tx();

  logAudit({
    actorUserId: req.user.id,
    action: `ASSIGNMENT_${status.toUpperCase()}`,
    entityType: 'assignment',
    entityId: row.id,
    summary: `Volunteer updated assignment status to ${status}`,
  });

  return res.json({
    message: 'Task status updated.',
    assignment_status: status,
    request_status: nextRequestStatus,
  });
}

module.exports = {
  applyAsVolunteer,
  getVolunteerProfile,
  listMyAssignments,
  getAssignmentDetail,
  updateAssignmentStatus,
};
