import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';

const EMPTY = {
  name: '',
  summary: '',
  geographic_scope: '',
  eligibility_summary: '',
  benefits_summary: '',
  documents_summary: '',
  how_to_apply: '',
  official_url: '',
  official_contact: '',
  source_url: '',
  verified_at: '',
  is_demo: false,
  is_published: true,
};

export default function AdminSchemes() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/admin/schemes')
      .then((d) => setItems(d.schemes || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      if (editingId) {
        await apiFetch(`/admin/schemes/${editingId}`, { method: 'PATCH', body: form });
        setMsg('Scheme updated.');
      } else {
        await apiFetch('/admin/schemes', { method: 'POST', body: form });
        setMsg('Scheme created.');
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete scheme "${name}"?`)) return;
    await apiFetch(`/admin/schemes/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <h1>Manage Government Health Schemes</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <form onSubmit={handleSave} className="card form-grid section">
        <h2>{editingId ? 'Edit Scheme' : 'Add Health Scheme'}</h2>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="s-name">Official Scheme Name</label>
            <input id="s-name" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="s-scope">Geographic Scope</label>
            <input id="s-scope" type="text" required value={form.geographic_scope} onChange={(e) => setForm({ ...form, geographic_scope: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="s-url">Official Portal URL</label>
            <input id="s-url" type="url" required value={form.official_url} onChange={(e) => setForm({ ...form, official_url: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="s-src">Source URL</label>
            <input id="s-src" type="url" required value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="s-ver">Last Verified Date</label>
            <input id="s-ver" type="date" value={form.verified_at} onChange={(e) => setForm({ ...form, verified_at: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="s-contact">Official Contact Note</label>
            <input id="s-contact" type="text" value={form.official_contact} onChange={(e) => setForm({ ...form, official_contact: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="s-sum">Plain-Language Summary</label>
          <textarea id="s-sum" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="s-elig">Eligibility Overview</label>
          <textarea id="s-elig" required value={form.eligibility_summary} onChange={(e) => setForm({ ...form, eligibility_summary: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="s-ben">Benefits Overview</label>
          <textarea id="s-ben" required value={form.benefits_summary} onChange={(e) => setForm({ ...form, benefits_summary: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="s-doc">Documents Commonly Requested</label>
          <textarea id="s-doc" required value={form.documents_summary} onChange={(e) => setForm({ ...form, documents_summary: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="s-how">How to Check / Apply Officially</label>
          <textarea id="s-how" required value={form.how_to_apply} onChange={(e) => setForm({ ...form, how_to_apply: e.target.value })} />
        </div>
        <div className="btn-group">
          <button type="submit" className="btn btn-primary btn-sm">{editingId ? 'Update Scheme' : 'Add Scheme'}</button>
          {editingId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <div className="card-stack">
        {items.map((s) => (
          <div key={s.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <strong>{s.name}</strong>
              <p className="muted" style={{ margin: 0 }}>{s.geographic_scope} • Verified: {s.verified_at || 'Unset'}</p>
            </div>
            <div className="btn-group">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(s.id); setForm({ ...EMPTY, ...s, official_contact: s.official_contact || '', verified_at: s.verified_at || '' }); }}>Edit</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id, s.name)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
