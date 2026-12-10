import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { REQUEST_CATEGORY_LABELS, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/requests/mine')
      .then((d) => setRequests(d.requests || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>My Assistance Requests</h1>
          <p className="muted" style={{ margin: 0 }}>Only you can view your submitted requests and status updates.</p>
        </div>
        <Link to="/community-help/request" className="btn btn-primary">+ New Assistance Request</Link>
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {loading ? (
        <p>Loading your requests...</p>
      ) : requests.length === 0 ? (
        <div className="card">
          <p>You have not submitted any community assistance requests yet.</p>
          <Link to="/community-help/request" className="btn btn-primary btn-sm">Submit Your First Request</Link>
        </div>
      ) : (
        <div className="card-stack">
          {requests.map((r) => (
            <article key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <strong>Reference: {r.public_reference}</strong>
                <StatusBadge status={r.status} />
              </div>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                {REQUEST_CATEGORY_LABELS[r.category] || r.category}
              </h2>
              <p style={{ margin: '0 0 0.5rem' }}>{r.description}</p>
              <p className="muted" style={{ margin: '0 0 0.75rem' }}>
                Locality: {r.locality} • Submitted: {formatDateTime(r.created_at)}
              </p>
              <Link to={`/my-requests/${r.id}`} className="btn btn-outline btn-sm">
                View Status &amp; History
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
