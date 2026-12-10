const { getDb } = require('../config/database');

function formatArticle(row) {
  let sourceUrls = [];
  try {
    sourceUrls = JSON.parse(row.source_urls_json || '[]');
  } catch (_) {
    sourceUrls = [];
  }
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    summary: row.summary,
    body: row.body,
    author_source: row.author_source,
    source_urls: sourceUrls,
    reviewed_at: row.reviewed_at,
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function listArticles(req, res) {
  const db = getDb();
  const { category } = req.query;
  const conditions = ['is_published = 1'];
  const params = [];

  if (category && String(category).trim()) {
    conditions.push('category = ?');
    params.push(String(category).trim());
  }

  const rows = db
    .prepare(`SELECT * FROM wellness_articles WHERE ${conditions.join(' AND ')} ORDER BY reviewed_at DESC, title ASC`)
    .all(...params);

  res.json({ articles: rows.map(formatArticle) });
}

function getArticleBySlug(req, res) {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM wellness_articles WHERE slug = ? AND is_published = 1')
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Wellness article not found.' });
  }
  return res.json({ article: formatArticle(row) });
}

module.exports = { formatArticle, listArticles, getArticleBySlug };
