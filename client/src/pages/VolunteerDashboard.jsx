import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../services/api';
import { REQUEST_CATEGORY_LABELS, formatDateTime } from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';

export default function VolunteerDashboard() {
  const [profile, setProfile] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const pData = await apiFetch('/volunteers/me');
      setProfile(pData.profile);
      if (pData.profile.application_status === 'approved') {
        const aData = await apiFetch('/volunteers/assignments');
        setAssignments(aData.assignments || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openTask = async (assignmentId) => {
    setError('');
    setMsg('');
    try {
      const detail = await apiFetch(`/volunteers/assignments/${assignmentId}`);
      setSelected(detail);
      setNote('');
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (status) => {
    if (!selected) return;
    setError('');
    setMsg('');
    try {
      const res = await apiFetch(`/volunteers/assignments/${selected.assignment.assignment_id}/status`, {
        method: 'PATCH',
        body: { status, safe_note: note },
      });
      setMsg(res.message);
      await load();
      await openTask(selected.assignment.assignment_id);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading volunteer dashboard...</p>;

  return (
    <div>
      <h1>Volunteer Dashboard</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      {profile && profile.application_status !== 'approved' ? (
        <div className="card card-stack">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h2 style={{ margin: 0 }}>Application Status:</h2>
            <StatusBadge status={profile.application_status} />
          </div>
          <p>
            {profile.application_status === 'pending'
              ? 'Your volunteer application is currently awaiting administrator review. Once approved, your assigned neighbourhood tasks will appear here.'
              : 'Your volunteer account is not currently active for assignments. Please contact the neighbourhood coordinator if you have questions.'}
          </p>
          {profile.review_note && <p className="muted"><strong>Reviewer Note:</strong> {profile.review_note}</p>}
        </div>
      ) : (
        <div className="grid-2">
          <div className="card-stack">
            <h2>My Assigned Tasks ({assignments.length})</h2>
            {assignments.length === 0 ? (
              <div className="card"><p>No tasks have been assigned to you yet.</p></div>
            ) : (
              assignments.map((a) => (
                <article key={a.assignment_id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <strong>{a.public_reference}</strong>
                    <StatusBadge status={a.assignment_status} type="assignment" />
                  </div>
                  <h3 style={{ marginTop: '0.4rem' }}>{REQUEST_CATEGORY_LABELS[a.category]}</h3>
                  <p className="muted" style={{ margin: '0 0 0.5rem' }}>
                    Resident: {a.resident_name} • Locality: {a.locality}
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openTask(a.assignment_id)}>
                    View Task Details
                  </button>
                </article>
              ))
            )}
          </div>

          <div>
            {selected ? (
              <div className="card card-stack">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 style={{ margin: 0 }}>{selected.assignment.public_reference}</h2>
                  <StatusBadge status={selected.assignment.assignment_status} type="assignment" />
                </div>
                <p><strong>Category:</strong> {REQUEST_CATEGORY_LABELS[selected.assignment.category]}</p>
                <p><strong>Description:</strong> {selected.assignment.description}</p>
                <p><strong>Locality:</strong> {selected.assignment.locality} • <strong>Preferred Time:</strong> {selected.assignment.preferred_time || 'Flexible'}</p>

                {selected.assignment.resident_contact ? (
                  <div className="banner banner-info">
                    <strong>Minimum Resident Contact ({selected.assignment.resident_contact.method}):</strong>{' '}
                    {selected.assignment.resident_contact.value}
                    <br />
                    <small>Use only for this assigned non-emergency task. Never request OTPs, cash, or IDs.</small>
                  </div>
                ) : (
                  <p className="muted">Resident contact details are hidden for closed tasks.</p>
                )}

                {['assigned', 'accepted', 'in_progress'].includes(selected.assignment.assignment_status) && (
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="vol-note">Safe Status Note (optional, visible to resident/admin)</label>
                      <input
                        id="vol-note"
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Spoke with resident and guided them to official portal"
                      />
                    </div>
                    <div className="btn-group">
                      {selected.assignment.assignment_status === 'assigned' && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => updateStatus('accepted')}>
                          Accept Task
                        </button>
                      )}
                      {['assigned', 'accepted'].includes(selected.assignment.assignment_status) && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => updateStatus('in_progress')}>
                          Start Task
                        </button>
                      )}
                      {['accepted', 'in_progress'].includes(selected.assignment.assignment_status) && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => updateStatus('completed')}>
                          Mark Completed
                        </button>
                      )}
                      {selected.assignment.assignment_status === 'assigned' && (
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => updateStatus('declined')}>
                          Decline
                        </button>
                      )}
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => updateStatus('concern_reported')}>
                        Report a Concern
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <h3>Status History</h3>
                  {selected.history.map((h) => (
                    <p key={h.id} className="muted" style={{ margin: '0.25rem 0' }}>
                      <strong>{h.new_status}</strong> ({formatDateTime(h.created_at)}) — {h.safe_note}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="card">
                <p className="muted" style={{ margin: 0 }}>Select an assigned task on the left to view details and update status.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
