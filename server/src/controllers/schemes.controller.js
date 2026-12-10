const { getDb } = require('../config/database');

function formatScheme(row) {
  return {
    ...row,
    is_demo: Boolean(row.is_demo),
    is_published: Boolean(row.is_published),
  };
}

function listSchemes(_req, res) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM schemes WHERE is_published = 1 ORDER BY name ASC')
    .all();
  res.json({ schemes: rows.map(formatScheme) });
}

function getSchemeBySlug(req, res) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM schemes WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Health scheme not found.' });
  }
  return res.json({ scheme: formatScheme(row) });
}

module.exports = { formatScheme, listSchemes, getSchemeBySlug };
