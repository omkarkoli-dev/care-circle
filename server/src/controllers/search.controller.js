const { getDb } = require('../config/database');

function searchAll(req, res) {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!rawQuery) {
    return res.json({
      query: '',
      totalCount: 0,
      results: {
        hospitals: [],
        schemes: [],
        helplines: [],
        articles: [],
      },
    });
  }

  const db = getDb();
  const pattern = `%${rawQuery}%`;

  const hospitals = db
    .prepare(
      `SELECT id, name, slug, facility_type, locality, city, is_demo, verified_at
       FROM hospitals
       WHERE is_published = 1
         AND (
           name LIKE ?
           OR locality LIKE ?
           OR city LIKE ?
           OR services_json LIKE ?
           OR facility_type LIKE ?
         )
       ORDER BY is_demo ASC, name ASC
       LIMIT 6`
    )
    .all(pattern, pattern, pattern, pattern, pattern)
    .map((h) => ({
      ...h,
      is_demo: Boolean(h.is_demo),
    }));

  const schemes = db
    .prepare(
      `SELECT id, name, slug, geographic_scope, summary, verified_at
       FROM schemes
       WHERE is_published = 1
         AND (
           name LIKE ?
           OR summary LIKE ?
           OR geographic_scope LIKE ?
           OR eligibility_summary LIKE ?
         )
       ORDER BY name ASC
       LIMIT 5`
    )
    .all(pattern, pattern, pattern, pattern);

  const helplines = db
    .prepare(
      `SELECT id, service_name, phone_number, purpose, region, is_demo, verified_at
       FROM helplines
       WHERE is_published = 1
         AND (
           service_name LIKE ?
           OR phone_number LIKE ?
           OR purpose LIKE ?
           OR region LIKE ?
         )
       ORDER BY priority_order ASC, service_name ASC
       LIMIT 5`
    )
    .all(pattern, pattern, pattern, pattern)
    .map((hp) => ({
      ...hp,
      is_demo: Boolean(hp.is_demo),
    }));

  const articles = db
    .prepare(
      `SELECT id, title, slug, category, summary, reviewed_at
       FROM wellness_articles
       WHERE is_published = 1
         AND (
           title LIKE ?
           OR summary LIKE ?
           OR category LIKE ?
         )
       ORDER BY reviewed_at DESC, title ASC
       LIMIT 5`
    )
    .all(pattern, pattern, pattern);

  const totalCount =
    hospitals.length + schemes.length + helplines.length + articles.length;

  return res.json({
    query: rawQuery,
    totalCount,
    results: {
      hospitals,
      schemes,
      helplines,
      articles,
    },
  });
}

module.exports = { searchAll };
