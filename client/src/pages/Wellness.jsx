import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { ARTICLE_CATEGORY_LABELS } from '../utils/formatters';
import SkeletonCard from '../components/SkeletonCard';

export default function Wellness() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = category ? `?category=${encodeURIComponent(category)}` : '';
    apiFetch(`/articles${qs}`)
      .then((d) => setArticles(d.articles || []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div>
      <h1>Health &amp; Wellness Guides</h1>
      <p className="lead">
        Plain-language educational articles for senior citizens and families.
      </p>

      <div className="banner banner-info">
        <strong>Educational Notice:</strong> Articles here are for general awareness only and do not
        replace personalised medical advice, diagnosis, or prescriptions from a qualified doctor.
      </div>

      <div className="filter-pills" role="group" aria-label="Filter wellness articles by topic">
        <button
          type="button"
          className={`filter-pill ${category === '' ? 'active' : ''}`}
          onClick={() => setCategory('')}
        >
          All Topics
        </button>
        {Object.entries(ARTICLE_CATEGORY_LABELS).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`filter-pill ${category === k ? 'active' : ''}`}
            onClick={() => setCategory(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonCard count={3} />
      ) : articles.length === 0 ? (
        <div className="card"><p>No wellness articles found for this topic.</p></div>
      ) : (
        <div className="grid-2">
          {articles.map((a) => (
            <article key={a.id} className="card card-interactive card-stack">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-info">{ARTICLE_CATEGORY_LABELS[a.category] || a.category}</span>
                {a.reviewed_at && <span className="muted">Reviewed: {a.reviewed_at}</span>}
              </div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 0 }}>{a.title}</h2>
              <p className="muted" style={{ margin: 0 }}>{a.summary}</p>
              <div>
                <Link to={`/wellness/${a.slug}`} className="btn btn-primary btn-sm">Read Article →</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
