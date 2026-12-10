import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';
import { REQUEST_CATEGORY_LABELS } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

export default function AdminVolunteers() {
  const [volunteers, setVolunteers] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/admin/volunteers')
      .then((d) => setVolunteers(d.volunteers || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (profileId, application_status) => {
    setError('');
    setMsg('');
    try {
      const res = await apiFetch(`/admin/volunteers/${profileId}/review`, {
        method: 'PATCH',
        body: { application_status, review_note: `Set to ${application_status} by admin.` },
      });
      setMsg(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Manage Volunteer Applications</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <div className="card-stack">
        {volunteers.map((v) => (
          <article key={v.id} className="card card-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{v.full_name}</h2>
              <StatusBadge status={v.application_status} />
            </div>
            <p className="muted" style={{ margin: 0 }}>
              Email: {v.email} • Phone: {v.phone || 'Not provided'} • Locality: {v.locality}
            </p>
            <p style={{ margin: 0 }}><strong>Availability:</strong> {v.availability}</p>
            <p style={{ margin: 0 }}><strong>Motivation:</strong> {v.motivation}</p>
            <div className="btn-group">
              {(v.skills_categories || []).map((c) => (
                <span key={c} className="badge badge-neutral">{REQUEST_CATEGORY_LABELS[c] || c}</span>
              ))}
            </div>
            <div className="btn-group">
              {v.application_status !== 'approved' && (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => review(v.id, 'approved')}>
                  Approve Volunteer
                </button>
              )}
              {v.application_status !== 'rejected' && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => review(v.id, 'rejected')}>
                  Reject
                </button>
              )}
              {v.application_status === 'approved' && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => review(v.id, 'suspended')}>
                  Suspend
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
