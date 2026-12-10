const { getDb } = require('../config/database');

function formatHospital(row) {
  let services = [];
  try {
    services = JSON.parse(row.services_json || '[]');
  } catch (_) {
    services = [];
  }
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    facility_type: row.facility_type,
    address: row.address,
    locality: row.locality,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    phone: row.phone,
    website_url: row.website_url,
    services,
    opening_hours_text: row.opening_hours_text,
    emergency_facility_note: row.emergency_facility_note,
    source_url: row.source_url,
    verified_at: row.verified_at,
    is_demo: Boolean(row.is_demo),
    is_published: Boolean(row.is_published),
    updated_at: row.updated_at,
  };
}

function listHospitals(req, res) {
  const db = getDb();
  const { q, type, locality, verified } = req.query;

  const conditions = ['is_published = 1'];
  const params = [];

  if (q && String(q).trim()) {
    const term = `%${String(q).trim().slice(0, 100)}%`;
    conditions.push('(name LIKE ? OR locality LIKE ? OR address LIKE ? OR services_json LIKE ?)');
    params.push(term, term, term, term);
  }

  if (type && String(type).trim()) {
    conditions.push('facility_type = ?');
    params.push(String(type).trim());
  }

  if (locality && String(locality).trim()) {
    conditions.push('locality LIKE ?');
    params.push(`%${String(locality).trim().slice(0, 100)}%`);
  }

  if (verified === 'true') {
    conditions.push('is_demo = 0 AND verified_at IS NOT NULL');
  }

  const sql = `
    SELECT * FROM hospitals
    WHERE ${conditions.join(' AND ')}
    ORDER BY is_demo ASC, name ASC
  `;

  const rows = db.prepare(sql).all(...params);
  const localities = db
    .prepare('SELECT DISTINCT locality FROM hospitals WHERE is_published = 1 ORDER BY locality ASC')
    .all()
    .map((r) => r.locality);

  res.json({
    hospitals: rows.map(formatHospital),
    localities,
  });
}

function getHospitalBySlug(req, res) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM hospitals WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Healthcare facility not found.' });
  }

  return res.json({ hospital: formatHospital(row) });
}

module.exports = {
  formatHospital,
  listHospitals,
  getHospitalBySlug,
};
