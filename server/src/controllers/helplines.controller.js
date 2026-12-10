const { getDb } = require('../config/database');

function formatHelpline(row) {
  return {
    ...row,
    is_demo: Boolean(row.is_demo),
    is_published: Boolean(row.is_published),
  };
}

function listHelplines(_req, res) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM helplines WHERE is_published = 1 ORDER BY priority_order ASC, service_name ASC')
    .all();
  res.json({ helplines: rows.map(formatHelpline) });
}

module.exports = { formatHelpline, listHelplines };
