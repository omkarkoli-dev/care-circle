const { getDb } = require('../config/database');
const { generateId } = require('../utils/crypto');
const { slugify } = require('../utils/slugify');
const { logAudit } = require('../services/audit.service');
const { formatHospital } = require('./hospitals.controller');
const { formatScheme } = require('./schemes.controller');
const { formatHelpline } = require('./helplines.controller');
const { formatArticle } = require('./articles.controller');

function getDashboardStats(_req, res) {
  const db = getDb();
  const stats = {
    new_requests: db
      .prepare("SELECT COUNT(*) AS c FROM assistance_requests WHERE status = 'pending_review'")
      .get().c,
    pending_volunteers: db
      .prepare("SELECT COUNT(*) AS c FROM volunteer_profiles WHERE application_status = 'pending'")
      .get().c,
    assigned_requests: db
      .prepare("SELECT COUNT(*) AS c FROM assistance_requests WHERE status IN ('assigned', 'in_progress')")
      .get().c,
    completed_requests: db
      .prepare("SELECT COUNT(*) AS c FROM assistance_requests WHERE status = 'completed'")
      .get().c,
    active_hospitals: db
      .prepare('SELECT COUNT(*) AS c FROM hospitals WHERE is_published = 1')
      .get().c,
    published_schemes: db
      .prepare('SELECT COUNT(*) AS c FROM schemes WHERE is_published = 1')
      .get().c,
    approved_volunteers: db
      .prepare("SELECT COUNT(*) AS c FROM volunteer_profiles WHERE application_status = 'approved'")
      .get().c,
    flagged_concerns: db
      .prepare('SELECT COUNT(*) AS c FROM assistance_requests WHERE concern_flagged = 1 AND status != \'completed\'')
      .get().c,
  };

  const recentAudit = db
    .prepare(`
      SELECT a.id, a.action, a.entity_type, a.summary, a.created_at, u.full_name AS actor_name
      FROM audit_logs a
      LEFT JOIN users u ON u.id = a.actor_user_id
      ORDER BY a.created_at DESC
      LIMIT 10
    `)
    .all();

  res.json({ stats, recentAudit });
}

// --- Requests Management ---
function listAllRequests(req, res) {
  const db = getDb();
  const { status } = req.query;
  const where = status ? 'WHERE r.status = ?' : '';
  const params = status ? [String(status)] : [];

  const rows = db
    .prepare(`
      SELECT
        r.*,
        u.full_name AS resident_name,
        u.email AS resident_email,
        (
          SELECT v.full_name
          FROM assignments a
          JOIN users v ON v.id = a.volunteer_user_id
          WHERE a.request_id = r.id AND a.assignment_status != 'declined'
          ORDER BY a.assigned_at DESC
          LIMIT 1
        ) AS assigned_volunteer_name
      FROM assistance_requests r
      JOIN users u ON u.id = r.resident_user_id
      ${where}
      ORDER BY r.concern_flagged DESC, r.created_at DESC
    `)
    .all(...params);

  res.json({ requests: rows });
}

function updateRequestStatus(req, res) {
  const db = getDb();
  const { status, safe_note } = req.body;
  const existing = db.prepare('SELECT id, status, public_reference FROM assistance_requests WHERE id = ?').get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: 'Assistance request not found.' });
  }

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE assistance_requests
      SET status = ?,
          concern_flagged = CASE WHEN ? IN ('completed', 'rejected', 'cancelled') THEN 0 ELSE concern_flagged END,
          closed_at = CASE WHEN ? IN ('completed', 'rejected', 'cancelled') THEN datetime('now') ELSE closed_at END,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(status, status, status, existing.id);

    db.prepare(`
      INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      generateId(),
      existing.id,
      req.user.id,
      existing.status,
      status,
      safe_note || `Status updated to ${status} by administrator.`
    );
  });
  tx();

  logAudit({
    actorUserId: req.user.id,
    action: 'ADMIN_REQUEST_STATUS_UPDATED',
    entityType: 'assistance_request',
    entityId: existing.id,
    summary: `Updated ${existing.public_reference} to ${status}`,
  });

  res.json({ message: 'Request status updated.' });
}

function assignVolunteerToRequest(req, res) {
  const db = getDb();
  const { volunteer_user_id, safe_note } = req.body;

  const request = db.prepare('SELECT * FROM assistance_requests WHERE id = ?').get(req.params.id);
  if (!request) {
    return res.status(404).json({ error: 'Assistance request not found.' });
  }

  const volunteer = db
    .prepare(`
      SELECT u.id, u.full_name, vp.application_status
      FROM users u
      JOIN volunteer_profiles vp ON vp.user_id = u.id
      WHERE u.id = ? AND u.role = 'volunteer' AND u.account_status = 'active'
    `)
    .get(volunteer_user_id);

  if (!volunteer || volunteer.application_status !== 'approved') {
    return res.status(400).json({ error: 'Only active, admin-approved volunteers can be assigned to requests.' });
  }

  const assignmentId = generateId();
  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO assignments (id, request_id, volunteer_user_id, assigned_by_admin_id, assignment_status)
      VALUES (?, ?, ?, ?, 'assigned')
    `).run(assignmentId, request.id, volunteer.id, req.user.id);

    db.prepare(`
      UPDATE assistance_requests
      SET status = 'assigned', concern_flagged = 0, updated_at = datetime('now')
      WHERE id = ?
    `).run(request.id);

    db.prepare(`
      INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
      VALUES (?, ?, ?, ?, 'assigned', ?)
    `).run(
      generateId(),
      request.id,
      req.user.id,
      request.status,
      safe_note || 'Assigned to an approved community volunteer.'
    );
  });
  tx();

  logAudit({
    actorUserId: req.user.id,
    action: 'VOLUNTEER_ASSIGNED',
    entityType: 'assignment',
    entityId: assignmentId,
    summary: `Assigned request ${request.public_reference} to approved volunteer`,
  });

  res.status(201).json({
    message: 'Volunteer assigned successfully.',
    assignment_id: assignmentId,
  });
}

// --- Volunteers Management ---
function listAllVolunteers(_req, res) {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT
        vp.*,
        u.full_name,
        u.email,
        u.phone,
        u.account_status
      FROM volunteer_profiles vp
      JOIN users u ON u.id = vp.user_id
      ORDER BY
        CASE vp.application_status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END,
        vp.created_at DESC
    `)
    .all();

  res.json({
    volunteers: rows.map((r) => ({
      ...r,
      skills_categories: JSON.parse(r.skills_categories_json || '[]'),
    })),
  });
}

function reviewVolunteer(req, res) {
  const db = getDb();
  const { application_status, review_note } = req.body;
  const profile = db.prepare('SELECT id, user_id FROM volunteer_profiles WHERE id = ?').get(req.params.id);

  if (!profile) {
    return res.status(404).json({ error: 'Volunteer application not found.' });
  }

  db.prepare(`
    UPDATE volunteer_profiles
    SET application_status = ?, review_note = ?, reviewed_by = ?, reviewed_at = datetime('now'), updated_at = datetime('now')
    WHERE id = ?
  `).run(application_status, review_note || null, req.user.id, profile.id);

  logAudit({
    actorUserId: req.user.id,
    action: `VOLUNTEER_${application_status.toUpperCase()}`,
    entityType: 'volunteer_profile',
    entityId: profile.id,
    summary: `Volunteer application set to ${application_status}`,
  });

  res.json({ message: `Volunteer status updated to ${application_status}.` });
}

// --- Hospitals CRUD ---
function listAdminHospitals(_req, res) {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM hospitals ORDER BY updated_at DESC').all();
  res.json({ hospitals: rows.map(formatHospital) });
}

function createHospital(req, res) {
  const db = getDb();
  const d = req.body;
  const id = generateId();
  let slug = slugify(d.name);
  if (db.prepare('SELECT id FROM hospitals WHERE slug = ?').get(slug)) {
    slug = `${slug}-${id.slice(0, 6)}`;
  }

  db.prepare(`
    INSERT INTO hospitals (
      id, name, slug, facility_type, address, locality, city, state, pincode,
      phone, website_url, services_json, opening_hours_text, emergency_facility_note,
      source_url, verified_at, is_demo, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, d.name, slug, d.facility_type, d.address, d.locality, d.city, d.state, d.pincode || null,
    d.phone || null, d.website_url || null, JSON.stringify(d.services || []),
    d.opening_hours_text || null, d.emergency_facility_note || null,
    d.source_url || null, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0
  );

  logAudit({ actorUserId: req.user.id, action: 'HOSPITAL_CREATED', entityType: 'hospital', entityId: id, summary: d.name });
  const created = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(id);
  res.status(201).json({ hospital: formatHospital(created) });
}

function updateHospital(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Hospital not found.' });

  const d = req.body;
  db.prepare(`
    UPDATE hospitals
    SET name = ?, facility_type = ?, address = ?, locality = ?, city = ?, state = ?, pincode = ?,
        phone = ?, website_url = ?, services_json = ?, opening_hours_text = ?, emergency_facility_note = ?,
        source_url = ?, verified_at = ?, is_demo = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name, d.facility_type, d.address, d.locality, d.city, d.state, d.pincode || null,
    d.phone || null, d.website_url || null, JSON.stringify(d.services || []),
    d.opening_hours_text || null, d.emergency_facility_note || null,
    d.source_url || null, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0, existing.id
  );

  logAudit({ actorUserId: req.user.id, action: 'HOSPITAL_UPDATED', entityType: 'hospital', entityId: existing.id, summary: d.name });
  const updated = db.prepare('SELECT * FROM hospitals WHERE id = ?').get(existing.id);
  res.json({ hospital: formatHospital(updated) });
}

function deleteHospital(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id, name FROM hospitals WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Hospital not found.' });

  db.prepare('DELETE FROM hospitals WHERE id = ?').run(existing.id);
  logAudit({ actorUserId: req.user.id, action: 'HOSPITAL_DELETED', entityType: 'hospital', entityId: existing.id, summary: existing.name });
  res.json({ message: 'Hospital deleted.' });
}

// --- Schemes CRUD ---
function listAdminSchemes(_req, res) {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM schemes ORDER BY updated_at DESC').all();
  res.json({ schemes: rows.map(formatScheme) });
}

function createScheme(req, res) {
  const db = getDb();
  const d = req.body;
  const id = generateId();
  let slug = slugify(d.name);
  if (db.prepare('SELECT id FROM schemes WHERE slug = ?').get(slug)) {
    slug = `${slug}-${id.slice(0, 6)}`;
  }

  db.prepare(`
    INSERT INTO schemes (
      id, name, slug, summary, geographic_scope, eligibility_summary, benefits_summary,
      documents_summary, how_to_apply, official_url, official_contact, source_url,
      verified_at, is_demo, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, d.name, slug, d.summary, d.geographic_scope, d.eligibility_summary, d.benefits_summary,
    d.documents_summary, d.how_to_apply, d.official_url, d.official_contact || null,
    d.source_url, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0
  );

  logAudit({ actorUserId: req.user.id, action: 'SCHEME_CREATED', entityType: 'scheme', entityId: id, summary: d.name });
  res.status(201).json({ scheme: formatScheme(db.prepare('SELECT * FROM schemes WHERE id = ?').get(id)) });
}

function updateScheme(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM schemes WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Scheme not found.' });

  const d = req.body;
  db.prepare(`
    UPDATE schemes
    SET name = ?, summary = ?, geographic_scope = ?, eligibility_summary = ?, benefits_summary = ?,
        documents_summary = ?, how_to_apply = ?, official_url = ?, official_contact = ?,
        source_url = ?, verified_at = ?, is_demo = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name, d.summary, d.geographic_scope, d.eligibility_summary, d.benefits_summary,
    d.documents_summary, d.how_to_apply, d.official_url, d.official_contact || null,
    d.source_url, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0, existing.id
  );

  logAudit({ actorUserId: req.user.id, action: 'SCHEME_UPDATED', entityType: 'scheme', entityId: existing.id, summary: d.name });
  res.json({ scheme: formatScheme(db.prepare('SELECT * FROM schemes WHERE id = ?').get(existing.id)) });
}

function deleteScheme(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id, name FROM schemes WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Scheme not found.' });

  db.prepare('DELETE FROM schemes WHERE id = ?').run(existing.id);
  logAudit({ actorUserId: req.user.id, action: 'SCHEME_DELETED', entityType: 'scheme', entityId: existing.id, summary: existing.name });
  res.json({ message: 'Scheme deleted.' });
}

// --- Helplines CRUD ---
function listAdminHelplines(_req, res) {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM helplines ORDER BY priority_order ASC, service_name ASC').all();
  res.json({ helplines: rows.map(formatHelpline) });
}

function createHelpline(req, res) {
  const db = getDb();
  const d = req.body;
  const id = generateId();

  db.prepare(`
    INSERT INTO helplines (
      id, service_name, phone_number, purpose, region, operating_hours,
      priority_order, source_url, verified_at, is_demo, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, d.service_name, d.phone_number, d.purpose, d.region, d.operating_hours || null,
    d.priority_order, d.source_url || null, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0
  );

  logAudit({ actorUserId: req.user.id, action: 'HELPLINE_CREATED', entityType: 'helpline', entityId: id, summary: d.service_name });
  res.status(201).json({ helpline: formatHelpline(db.prepare('SELECT * FROM helplines WHERE id = ?').get(id)) });
}

function updateHelpline(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM helplines WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Helpline not found.' });

  const d = req.body;
  db.prepare(`
    UPDATE helplines
    SET service_name = ?, phone_number = ?, purpose = ?, region = ?, operating_hours = ?,
        priority_order = ?, source_url = ?, verified_at = ?, is_demo = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.service_name, d.phone_number, d.purpose, d.region, d.operating_hours || null,
    d.priority_order, d.source_url || null, d.verified_at || null, d.is_demo ? 1 : 0, d.is_published ? 1 : 0, existing.id
  );

  logAudit({ actorUserId: req.user.id, action: 'HELPLINE_UPDATED', entityType: 'helpline', entityId: existing.id, summary: d.service_name });
  res.json({ helpline: formatHelpline(db.prepare('SELECT * FROM helplines WHERE id = ?').get(existing.id)) });
}

function deleteHelpline(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id, service_name FROM helplines WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Helpline not found.' });

  db.prepare('DELETE FROM helplines WHERE id = ?').run(existing.id);
  logAudit({ actorUserId: req.user.id, action: 'HELPLINE_DELETED', entityType: 'helpline', entityId: existing.id, summary: existing.service_name });
  res.json({ message: 'Helpline deleted.' });
}

// --- Wellness Articles CRUD ---
function listAdminArticles(_req, res) {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM wellness_articles ORDER BY updated_at DESC').all();
  res.json({ articles: rows.map(formatArticle) });
}

function createArticle(req, res) {
  const db = getDb();
  const d = req.body;
  const id = generateId();
  let slug = slugify(d.title);
  if (db.prepare('SELECT id FROM wellness_articles WHERE slug = ?').get(slug)) {
    slug = `${slug}-${id.slice(0, 6)}`;
  }

  db.prepare(`
    INSERT INTO wellness_articles (
      id, title, slug, category, summary, body, author_source, source_urls_json, reviewed_at, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, d.title, slug, d.category, d.summary, d.body, d.author_source,
    JSON.stringify(d.source_urls || []), d.reviewed_at || null, d.is_published ? 1 : 0
  );

  logAudit({ actorUserId: req.user.id, action: 'ARTICLE_CREATED', entityType: 'wellness_article', entityId: id, summary: d.title });
  res.status(201).json({ article: formatArticle(db.prepare('SELECT * FROM wellness_articles WHERE id = ?').get(id)) });
}

function updateArticle(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM wellness_articles WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Article not found.' });

  const d = req.body;
  db.prepare(`
    UPDATE wellness_articles
    SET title = ?, category = ?, summary = ?, body = ?, author_source = ?,
        source_urls_json = ?, reviewed_at = ?, is_published = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.title, d.category, d.summary, d.body, d.author_source,
    JSON.stringify(d.source_urls || []), d.reviewed_at || null, d.is_published ? 1 : 0, existing.id
  );

  logAudit({ actorUserId: req.user.id, action: 'ARTICLE_UPDATED', entityType: 'wellness_article', entityId: existing.id, summary: d.title });
  res.json({ article: formatArticle(db.prepare('SELECT * FROM wellness_articles WHERE id = ?').get(existing.id)) });
}

function deleteArticle(req, res) {
  const db = getDb();
  const existing = db.prepare('SELECT id, title FROM wellness_articles WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Article not found.' });

  db.prepare('DELETE FROM wellness_articles WHERE id = ?').run(existing.id);
  logAudit({ actorUserId: req.user.id, action: 'ARTICLE_DELETED', entityType: 'wellness_article', entityId: existing.id, summary: existing.title });
  res.json({ message: 'Article deleted.' });
}

module.exports = {
  getDashboardStats,
  listAllRequests,
  updateRequestStatus,
  assignVolunteerToRequest,
  listAllVolunteers,
  reviewVolunteer,
  listAdminHospitals,
  createHospital,
  updateHospital,
  deleteHospital,
  listAdminSchemes,
  createScheme,
  updateScheme,
  deleteScheme,
  listAdminHelplines,
  createHelpline,
  updateHelpline,
  deleteHelpline,
  listAdminArticles,
  createArticle,
  updateArticle,
  deleteArticle,
};
