import React, { useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../../services/api';
import { ARTICLE_CATEGORY_LABELS } from '../../utils/formatters';

const EMPTY = {
  title: '',
  category: 'healthy_ageing',
  summary: '',
  body: '',
  author_source: '',
  sourceUrlsText: '',
  reviewed_at: '',
  is_published: true,
};

export default function AdminArticles() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiFetch('/admin/articles')
      .then((d) => setItems(d.articles || []))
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
      source_urls: form.sourceUrlsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    delete payload.sourceUrlsText;
    try {
      if (editingId) {
        await apiFetch(`/admin/articles/${editingId}`, { method: 'PATCH', body: payload });
        setMsg('Article updated.');
      } else {
        await apiFetch('/admin/articles', { method: 'POST', body: payload });
        setMsg('Article created.');
      }
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete article "${title}"?`)) return;
    await apiFetch(`/admin/articles/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <h1>Manage Wellness Articles</h1>
      {error && <div className="banner banner-danger">{error}</div>}
      {msg && <div className="banner banner-success">{msg}</div>}

      <form onSubmit={handleSave} className="card form-grid section">
        <h2>{editingId ? 'Edit Article' : 'Publish Educational Article'}</h2>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="a-title">Title</label>
            <input id="a-title" type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="a-cat">Category</label>
            <select id="a-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {Object.entries(ARTICLE_CATEGORY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="a-auth">Author / Source Attribution</label>
            <input id="a-auth" type="text" required value={form.author_source} onChange={(e) => setForm({ ...form, author_source: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="a-rev">Reviewed Date</label>
            <input id="a-rev" type="date" value={form.reviewed_at} onChange={(e) => setForm({ ...form, reviewed_at: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="a-sum">Summary</label>
          <input id="a-sum" type="text" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="a-body">Body (Plain-language educational text)</label>
          <textarea id="a-body" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </div>
        <div className="form-group">
          <label htmlFor="a-urls">Reference URLs (one per line)</label>
          <textarea id="a-urls" value={form.sourceUrlsText} onChange={(e) => setForm({ ...form, sourceUrlsText: e.target.value })} placeholder="https://www.who.int/..." />
        </div>
        <div className="btn-group">
          <button type="submit" className="btn btn-primary btn-sm">{editingId ? 'Update Article' : 'Publish Article'}</button>
          {editingId && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <div className="card-stack">
        {items.map((a) => (
          <div key={a.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <strong>{a.title}</strong>
              <p className="muted" style={{ margin: 0 }}>{ARTICLE_CATEGORY_LABELS[a.category]} • Reviewed: {a.reviewed_at || 'Unset'}</p>
            </div>
            <div className="btn-group">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingId(a.id); setForm({ ...EMPTY, ...a, reviewed_at: a.reviewed_at || '', sourceUrlsText: (a.source_urls || []).join('\n') }); }}>Edit</button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id, a.title)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
