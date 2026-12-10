import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';
import { FACILITY_TYPE_LABELS } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  facility_type: 'government_hospital',
  address: '',
  locality: '',
  city: '',
  state: 'Maharashtra',
  pincode: '',
  phone: '',
  website_url: '',
  servicesText: '',
  opening_hours_text: '',
  emergency_facility_note: '',
  source_url: '',
  verified_at: '',
  is_demo: false,
  is_published: true,
};

export default function AdminHospitals() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/admin/hospitals')
      .then((d) => setItems(d.hospitals || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    const payload = {
      ...form,
      services: form.servicesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    delete payload.servicesText;

    try {
      if (editingId) {
        await apiFetch(`/admin/hospitals/${editingId}`, { method: 'PATCH', body: payload });
        setMsg('Hospital updated.');
      } else {
        await apiFetch('/admin/hospitals', { method: 'POST', body: payload });
        setMsg('Hospital created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"?`)) return;
    try {
      await apiFetch(`/admin/hospitals/${id}`, { method: 'DELETE' });
      setMsg('Hospital deleted.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Manage Hospitals &amp; Clinics</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <form onSubmit={handleSave} className="card form-grid section">
        <h2>{editingId ? 'Edit Facility' : 'Add Verified or Demo Facility'}</h2>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="h-name">Facility Name</label>
            <input id="h-name" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-type">Facility Type</label>
            <select id="h-type" value={form.facility_type} onChange={(e) => setForm({ ...form, facility_type: e.target.value })}>
              {Object.entries(FACILITY_TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="h-addr">Address</label>
            <input id="h-addr" type="text" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-loc">Locality</label>
            <input id="h-loc" type="text" required value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-city">City</label>
            <input id="h-city" type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-state">State</label>
            <input id="h-state" type="text" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-phone">Verified Phone (optional)</label>
            <input id="h-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="h-services">Services (comma separated)</label>
            <input id="h-services" type="text" value={form.servicesText} onChange={(e) => setForm({ ...form, servicesText: e.target.value })} placeholder="OPD, Pathology, Pharmacy" />
          </div>
          <div className="form-group">
            <label htmlFor="h-src">Source URL</label>
            <input id="h-src" type="url" value={form.source_url} onChange={(e) => setForm({ ...form, source_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className="form-group">
            <label htmlFor="h-ver">Last Verified Date (YYYY-MM-DD)</label>
            <input id="h-ver" type="date" value={form.verified_at} onChange={(e) => setForm({ ...form, verified_at: e.target.value })} />
          </div>
        </div>
        <div className="btn-group">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            Published
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <input type="checkbox" checked={form.is_demo} onChange={(e) => setForm({ ...form, is_demo: e.target.checked })} />
            Mark as Demo / Unverified Sample
          </label>
        </div>
        <div className="btn-group">
          <button type="submit" className="btn btn-primary btn-sm">{editingId ? 'Update Facility' : 'Add Facility'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type &amp; Locality</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((h) => (
              <tr key={h.id}>
                <td><strong>{h.name}</strong></td>
                <td>{FACILITY_TYPE_LABELS[h.facility_type]} • {h.locality}</td>
                <td>
                  {h.is_published ? <span className="badge badge-verified">Published</span> : <span className="badge badge-neutral">Draft</span>}{' '}
                  {h.is_demo && <span className="badge badge-demo">Demo</span>}
                </td>
                <td>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingId(h.id);
                        setForm({
                          ...EMPTY_FORM,
                          ...h,
                          phone: h.phone || '',
                          website_url: h.website_url || '',
                          source_url: h.source_url || '',
                          verified_at: h.verified_at || '',
                          opening_hours_text: h.opening_hours_text || '',
                          emergency_facility_note: h.emergency_facility_note || '',
                          pincode: h.pincode || '',
                          servicesText: (h.services || []).join(', '),
                        });
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(h.id, h.name)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
