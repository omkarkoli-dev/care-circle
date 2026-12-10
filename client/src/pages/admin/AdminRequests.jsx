import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';
import { REQUEST_CATEGORY_LABELS, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [selectedVol, setSelectedVol] = useState({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [rData, vData] = await Promise.all([
        apiFetch('/admin/requests'),
        apiFetch('/admin/volunteers'),
      ]);
      setRequests(rData.requests || []);
      setVolunteers((vData.volunteers || []).filter((v) => v.application_status === 'approved'));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const assignVolunteer = async (reqId) => {
    const volunteer_user_id = selectedVol[reqId];
    if (!volunteer_user_id) {
      setError('Select an approved volunteer first.');
      return;
    }
    setError('');
    setMsg('');
    try {
      const res = await apiFetch(`/admin/requests/${reqId}/assign`, {
        method: 'POST',
        body: { volunteer_user_id },
      });
      setMsg(res.message);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setStatus = async (reqId, status) => {
    setError('');
    setMsg('');
    try {
      await apiFetch(`/admin/requests/${reqId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setMsg(`Request updated to ${status}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Manage Assistance Requests</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <div className="card-stack">
        {requests.map((r) => (
          <article key={r.id} className="card card-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <strong>{r.public_reference}</strong> — {REQUEST_CATEGORY_LABELS[r.category]}
                {Boolean(r.concern_flagged) && (
                  <span className="badge badge-danger" style={{ marginLeft: '0.5rem' }}>! Concern Flagged</span>
                )}
              </div>
              <StatusBadge status={r.status} />
            </div>

            <p style={{ margin: 0 }}>{r.description}</p>
            <p className="muted" style={{ margin: 0 }}>
              Resident: {r.resident_name} • Locality: {r.locality} • Submitted: {formatDateTime(r.created_at)}
              {r.assigned_volunteer_name && <> • Assigned to: <strong>{r.assigned_volunteer_name}</strong></>}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <select
                aria-label={`Assign approved volunteer for ${r.public_reference}`}
                style={{ maxWidth: '300px' }}
                value={selectedVol[r.id] || ''}
                onChange={(e) => setSelectedVol({ ...selectedVol, [r.id]: e.target.value })}
              >
                <option value="">Choose approved volunteer...</option>
                {volunteers.map((v) => (
                  <option key={v.user_id} value={v.user_id}>
                    {v.full_name} ({v.locality})
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => assignVolunteer(r.id)}>
                Assign Volunteer
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(r.id, 'approved')}>
                Approve
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(r.id, 'completed')}>
                Mark Completed
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setStatus(r.id, 'rejected')}>
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
