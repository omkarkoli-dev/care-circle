import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SchemeDocumentChecklist from '../components/SchemeDocumentChecklist';

export default function SchemeDetail() {
  const { slug } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/schemes/${slug}`)
      .then((d) => setScheme(d.scheme))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p>Loading scheme details...</p>;
  if (error || !scheme) {
    return (
      <div>
        <Link to="/schemes" className="breadcrumb">← Back to Health Schemes</Link>
        <div className="banner banner-danger">{error || 'Scheme not found.'}</div>
      </div>
    );
  }

  return (
    <div>
      <Link to="/schemes" className="breadcrumb">← Back to Health Schemes</Link>
      <article className="card card-stack">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="badge badge-info">{scheme.geographic_scope}</span>
          {scheme.verified_at && <span className="badge badge-verified">Last verified: {scheme.verified_at}</span>}
        </div>

        <h1>{scheme.name}</h1>
        <p className="lead">{scheme.summary}</p>

        <div className="banner banner-warning">
          <strong>Important:</strong> CareCircle does not determine eligibility or guarantee scheme
          benefits. Requirements and coverage are set exclusively by the official government authority.
        </div>

        <div>
          <h2>Who May Be Eligible?</h2>
          <p>{scheme.eligibility_summary}</p>
        </div>

        <div>
          <h2>What It May Cover</h2>
          <p>{scheme.benefits_summary}</p>
        </div>

        <div>
          <h2>Documents Commonly Requested</h2>
          <p>{scheme.documents_summary}</p>
          <p className="muted">Note: Document requirements may vary by state or beneficiary category.</p>
        </div>

        <SchemeDocumentChecklist scheme={scheme} />

        <div>
          <h2>How to Check or Apply Officially</h2>
          <p>{scheme.how_to_apply}</p>
        </div>

        <div className="banner banner-info">
          <strong>Official Source:</strong>{' '}
          <a href={scheme.source_url} target="_blank" rel="noopener noreferrer">{scheme.source_url}</a>
          {scheme.official_contact && (
            <>
              <br />
              <strong>Official Contact Info:</strong> {scheme.official_contact}
            </>
          )}
        </div>

        <div className="btn-group">
          <a href={scheme.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Visit Official Scheme Portal ↗
          </a>
          <Link to="/schemes" className="btn btn-outline">Back to Schemes</Link>
        </div>
      </article>
    </div>
  );
}
