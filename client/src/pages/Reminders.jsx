import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../services/api';
import { REMINDER_TYPE_LABELS, formatDateTime } from '../utils/formatters';

export default function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    reminder_type: 'appointment',
    reminder_datetime: '',
    note: '',
  });
  const [notifStatus, setNotifStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    apiFetch('/reminders')
      .then((d) => setReminders(d.reminders || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await apiFetch(`/reminders/${editingId}`, { method: 'PATCH', body: form });
      } else {
        await apiFetch('/reminders', { method: 'POST', body: form });
      }
      setForm({ title: '', reminder_type: 'appointment', reminder_datetime: '', note: '' });
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleComplete = async (r) => {
    try {
      await apiFetch(`/reminders/${r.id}`, {
        method: 'PATCH',
        body: { is_completed: !r.is_completed },
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this personal reminder?')) return;
    try {
      await apiFetch(`/reminders/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const requestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('Browser notifications are not supported on this device. Reminders remain visible in the app.');
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      setNotifStatus(
        perm === 'granted'
          ? 'Browser notifications enabled while this app is open.'
          : 'Notifications were not enabled. Your reminders are still saved safely in the app.'
      );
    } catch (_) {
      setNotifStatus('Could not request notification permission. Reminders still work inside the app.');
    }
  };

  return (
    <div>
      <h1>My Personal Reminders</h1>
      <div className="banner banner-warning">
        <strong>Reminder Notice:</strong> Reminders are private personal convenience tools only.
        CareCircle does not suggest medicines or dosages, and reminders do not replace instructions
        from your doctor or pharmacist.
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {notifStatus && <div className="banner banner-info">{notifStatus}</div>}

      <div className="grid-2">
        <form onSubmit={handleSave} className="card form-grid">
          <h2>{editingId ? 'Edit Reminder' : 'Add a Reminder'}</h2>
          <div className="form-group">
            <label htmlFor="rem-title">Title</label>
            <input
              id="rem-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Clinic follow-up visit"
            />
          </div>
          <div className="form-group">
            <label htmlFor="rem-type">Reminder Type</label>
            <select
              id="rem-type"
              value={form.reminder_type}
              onChange={(e) => setForm({ ...form, reminder_type: e.target.value })}
            >
              {Object.entries(REMINDER_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="rem-dt">Date &amp; Time</label>
            <input
              id="rem-dt"
              type="datetime-local"
              required
              value={form.reminder_datetime}
              onChange={(e) => setForm({ ...form, reminder_datetime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="rem-note">Optional Note</label>
            <textarea
              id="rem-note"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="e.g. Carry previous appointment slip"
            />
          </div>
          <div className="btn-group">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Reminder'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm({ title: '', reminder_type: 'appointment', reminder_datetime: '', note: '' });
                }}
              >
                Cancel
              </button>
            )}
          </div>
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={requestBrowserNotifications}>
              Enable Optional Browser Alerts
            </button>
          </div>
        </form>

        <div className="card-stack">
          <h2>Saved Reminders</h2>
          {loading ? (
            <p>Loading reminders...</p>
          ) : reminders.length === 0 ? (
            <div className="card"><p>No reminders saved yet.</p></div>
          ) : (
            reminders.map((r) => (
              <article key={r.id} className="card" style={r.is_completed ? { opacity: 0.75 } : {}}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="badge badge-info">{REMINDER_TYPE_LABELS[r.reminder_type]}</span>
                  <span className={`badge ${r.is_completed ? 'badge-verified' : 'badge-demo'}`}>
                    {r.is_completed ? '✓ Completed' : '◷ Upcoming'}
                  </span>
                </div>
                <h3 style={{ marginTop: '0.5rem', textDecoration: r.is_completed ? 'line-through' : 'none' }}>
                  {r.title}
                </h3>
                <p className="muted" style={{ margin: '0 0 0.4rem' }}>{formatDateTime(r.reminder_datetime)}</p>
                {r.note && <p style={{ margin: '0 0 0.75rem' }}>{r.note}</p>}
                <div className="btn-group">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleComplete(r)}>
                    {r.is_completed ? 'Mark Active' : 'Mark Completed'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingId(r.id);
                      setForm({
                        title: r.title,
                        reminder_type: r.reminder_type,
                        reminder_datetime: r.reminder_datetime,
                        note: r.note || '',
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
