import React, { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useToast } from '../context/ToastContext';
import { REQUEST_CATEGORY_LABELS, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import ProgressStepper from '../components/ProgressStepper';

export default function RequestDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch(`/requests/${id}`)
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const copyReference = async (refCode) => {
    try {
      await navigator.clipboard.writeText(refCode);
      addToast(`Copied reference ${refCode} to clipboard.`);
    } catch (_) {
      addToast(`Your reference code is ${refCode}.`);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel this assistance request?')) return;
    try {
      await apiFetch(`/requests/${id}/cancel`, { method: 'PATCH' });
      addToast('Request cancelled.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading request details...</p>;
  if (error || !data) {
    return (
      <div>
        <Link to="/my-requests" className="breadcrumb">← Back to My Requests</Link>
        <div className="banner banner-danger">{error || 'Request not found.'}</div>
      </div>
    );
  }

  const { request, assignment, history } = data;
  const canCancel = !['completed', 'cancelled', 'rejected'].includes(request.status);

  return (
    <div>
      <Link to="/my-requests" className="breadcrumb">← Back to My Requests</Link>

      {location.state?.justCreated && (
        <div className="banner banner-success" role="status">
          <strong>Request Submitted!</strong> Your private reference code is{' '}
          <strong>{location.state.justCreated}</strong>. A neighbourhood administrator will review it soon.
        </div>
      )}

      <div className="card card-stack section">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>{request.public_reference}</h1>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => copyReference(request.public_reference)}
            >
              Copy Ref
            </button>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <ProgressStepper status={request.status} />

        <div className="card-inset">
          <p style={{ margin: '0 0 0.5rem' }}><strong>Category:</strong> {REQUEST_CATEGORY_LABELS[request.category]}</p>
          <p style={{ margin: '0 0 0.5rem' }}><strong>Description:</strong> {request.description}</p>
          <p className="muted" style={{ margin: 0 }}>
            <strong>Locality:</strong> {request.locality} •{' '}
            <strong>Preferred Contact:</strong> {request.preferred_contact_method} •{' '}
            <strong>Preferred Time:</strong> {request.preferred_time || 'Flexible'}
          </p>
        </div>

        {assignment && (
          <div className="banner banner-info" style={{ marginBottom: 0 }}>
            <strong>Assigned Volunteer:</strong> {assignment.volunteer_name} (Approved Volunteer)
          </div>
        )}

        {canCancel && (
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleCancel}>
              Cancel Request
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Status Timeline</h2>
        <div className="card-stack">
          {history.map((h) => (
            <div key={h.id} className="card-inset" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <StatusBadge status={h.new_status} />
                <span className="muted">{formatDateTime(h.created_at)}</span>
              </div>
              {h.safe_note && <p style={{ margin: '0.4rem 0 0' }}>{h.safe_note}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
