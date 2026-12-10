import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import SchemeEligibilityFinder from '../components/SchemeEligibilityFinder';

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/schemes')
      .then((d) => setSchemes(d.schemes || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1>Government Health Schemes</h1>
      <p className="lead">
        Plain-language summaries of public healthcare schemes to help senior citizens and families
        find official portals.
      </p>

      <div className="banner banner-warning" role="note">
        <strong>Eligibility Disclaimer:</strong> CareCircle does not determine eligibility, process
        applications, or guarantee benefits. Always verify current rules directly on the official
        government portal linked below.
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {!loading && schemes.length > 0 && <SchemeEligibilityFinder schemes={schemes} />}
      {loading ? (
        <p>Loading health schemes...</p>
      ) : (
        <div className="grid-2">
          {schemes.map((s) => (
            <article key={s.id} className="card card-stack">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-info">{s.geographic_scope}</span>
                {s.verified_at && <span className="badge badge-verified">Reviewed {s.verified_at}</span>}
              </div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 0 }}>{s.name}</h2>
              <p className="muted" style={{ margin: 0 }}>{s.summary}</p>
              <div className="btn-group">
                <Link to={`/schemes/${s.slug}`} className="btn btn-primary btn-sm">Read More</Link>
                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Official Portal ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
