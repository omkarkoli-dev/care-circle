import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { ARTICLE_CATEGORY_LABELS } from '../utils/formatters';

export default function ArticleDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    apiFetch(`/articles/${slug}`)
      .then((d) => setArticle(d.article))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (loading) return <p>Loading article...</p>;
  if (error || !article) {
    return (
      <div>
        <Link to="/wellness" className="breadcrumb">← Back to Health &amp; Wellness</Link>
        <div className="banner banner-danger">{error || 'Article not found.'}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="reading-progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      <Link to="/wellness" className="breadcrumb">← Back to Health &amp; Wellness</Link>
      <article className="card card-stack">
        <div>
          <span className="badge badge-info">
            {ARTICLE_CATEGORY_LABELS[article.category] || article.category}
          </span>
        </div>
        <h1>{article.title}</h1>
        <p className="muted">
          <strong>Source:</strong> {article.author_source}
          {article.reviewed_at && <> • <strong>Reviewed:</strong> {article.reviewed_at}</>}
        </p>

        <div className="banner banner-warning">
          <strong>Educational Disclaimer:</strong> This content is for general health awareness only.
          It does not diagnose conditions, prescribe medicines, or replace professional medical advice.
        </div>

        <div className="card-inset" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>
          {article.body}
        </div>

        {article.source_urls?.length > 0 && (
          <div className="banner banner-info">
            <strong>Official References:</strong>
            <ul style={{ margin: '0.5rem 0 0' }}>
              {article.source_urls.map((url) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
