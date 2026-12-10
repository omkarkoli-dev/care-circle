import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';

const EMPTY = {
  service_name: '',
  phone_number: '',
  purpose: '',
  region: '',
  operating_hours: '',
  priority_order: 10,
  source_url: '',
  verified_at: '',
  is_demo: false,
  is_published: true,
};

export default function AdminHelplines() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/admin/helplines')
      .then((d) => setItems(d.helplines || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    const payload = { ...form, priority_order: Number(form.priority_order) || 10 };
    try {
      if (editingId) {
        await apiFetch(`/admin/helplines/${editingId}`, { method: 'PATCH', body: payload });
        setMsg('Helpline updated.');
      } else {
        await apiFetch('/admin/helplines', { method: 'POST', body: payload });
        setMsg('Helpline created.');
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete helpline "${name}"?`)) return;
    await apiFetch(`/admin/helplines/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <h1>Manage Emergency &amp; Support Helplines</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <form onSubmit={handleSave} className="card form-grid section">
        <h2>{editingId ? 'Edit Helpline' : 'Add Verified Helpline'}</h2>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="hl-name">Service Name</label>
            <input id="hl-name" type="text" required value={form.service_name} onChange={(e) => setForm({ ...form, service_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="hl-num">Phone Number</label>
            <input id="hl-num" type="text" required value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="hl-reg">Region</label>
            <input id="hl-reg" type="text" required value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="hl-hrs">Operating Hours</label>
            <input id="hl-hrs" type="text" value={form.operating_hours} onChange={(e) => setForm({ ...form, operating_hours: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="hl-src">Official Source URL</label>
            <input id="hl-src" type="url" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="hl-ver">Verified Date</label>
            <input id="hl-ver" type="date" value={form.verified_at} onChange={(e) => setForm({ ...form, verified_at: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="hl-purp">Purpose</label>
          <input id="hl-purp" type="text" required value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
        </div>
        <div className="btn-group">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <input type="checkbox" checked={form.is_demo} onChange={(e) => setForm({ ...form, is_demo: e.target.checked })} />
            Mark as Sample Placeholder
          </label>
          <button type="submit" className="btn btn-primary btn-sm">{editingId ? 'Update Helpline' : 'Add Helpline'}</button>
          {editingId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <div className="card-stack">
        {items.map((h) => (
          <div key={h.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <strong>{h.service_name}</strong> ({h.phone_number})
              <p className="muted" style={{ margin: 0 }}>{h.region} • {h.is_demo ? 'Sample placeholder' : `Verified ${h.verified_at || ''}`}</p>
            </div>
            <div className="btn-group">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(h.id); setForm({ ...EMPTY, ...h, operating_hours: h.operating_hours || '', source_url: h.source_url || '', verified_at: h.verified_at || '' }); }}>Edit</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(h.id, h.service_name)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
