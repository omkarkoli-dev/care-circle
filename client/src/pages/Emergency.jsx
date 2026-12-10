import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

export default function Emergency() {
  const [helplines, setHelplines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/helplines')
      .then((d) => setHelplines(d.helplines || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1>Emergency Contacts</h1>

      <div className="banner banner-danger" role="alert" style={{ fontSize: '1.08rem' }}>
        <strong>For an immediate emergency, contact official emergency services directly.</strong>{' '}
        Do not wait for a CareCircle volunteer. CareCircle does not receive, monitor, or forward emergency calls.
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {loading ? (
        <p>Loading emergency contacts...</p>
      ) : (
        <div className="grid-2">
          {helplines.map((h) => {
            const isVerified = !h.is_demo && Boolean(h.verified_at);
            return (
              <article
                key={h.id}
                className="card card-stack"
                style={h.phone_number === '112' ? { borderColor: 'var(--danger)', borderWidth: '2.5px' } : {}}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="badge badge-neutral">{h.region}</span>
                  {isVerified ? (
                    <span className="badge badge-verified">✓ Checked {h.verified_at}</span>
                  ) : (
                    <span className="badge badge-demo">⚠ Sample placeholder — verify locally</span>
                  )}
                </div>

                <h2 style={{ marginBottom: 0 }}>{h.service_name}</h2>
                <div style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--danger)', lineHeight: 1.1 }}>
                  {h.phone_number}
                </div>
                <p style={{ margin: 0 }}>{h.purpose}</p>
                <p className="muted" style={{ margin: 0 }}>
                  <strong>Hours:</strong> {h.operating_hours || 'Verify locally'}
                  {h.source_url && (
                    <>
                      {' '}• <strong>Source:</strong>{' '}
                      <a href={h.source_url} target="_blank" rel="noopener noreferrer">{h.source_url}</a>
                    </>
                  )}
                </p>

                <div>
                  {isVerified ? (
                    <a href={`tel:${h.phone_number}`} className="btn btn-danger">
                      Call {h.phone_number} Now
                    </a>
                  ) : (
                    <span className="muted">
                      Click-to-call is disabled until an administrator replaces this sample placeholder with a verified number.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
