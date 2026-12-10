import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import { REQUEST_CATEGORY_LABELS } from '../utils/formatters';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function RequestHelp() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    category: 'find_facility',
    description: '',
    locality: user?.locality || '',
    preferred_contact_method: user?.phone ? 'phone' : 'email',
    preferred_time: '',
    contact_phone: user?.phone || '',
    consent_accepted: false,
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const data = await apiFetch('/requests', { method: 'POST', body: form });
      navigate(`/my-requests/${data.request.id}`, {
        state: { justCreated: data.request.public_reference },
      });
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <Link to="/community-help" className="breadcrumb">← Back to Community Help</Link>
      <h1>Request Non-Emergency Assistance</h1>
      <DisclaimerBanner variant="emergency" />

      <div className="banner banner-info">
        <strong>Privacy Reminder:</strong> Do <strong>not</strong> enter medical diagnoses, prescriptions,
        Aadhaar numbers, bank details, passwords, or OTPs in this form.
      </div>

      {error && <div className="banner banner-danger" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="form-group">
          <label htmlFor="req-cat">Assistance Category</label>
          <select
            id="req-cat"
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {Object.entries(REQUEST_CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          {fieldErrors.category && <span className="field-error">{fieldErrors.category}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="req-desc">How can a volunteer help? (max 500 characters)</label>
          <textarea
            id="req-desc"
            required
            maxLength={500}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Briefly describe the practical non-emergency assistance needed..."
          />
          <span className="form-hint">{form.description.length}/500 characters</span>
          {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="req-locality">Locality / Area</label>
            <input
              id="req-locality"
              type="text"
              required
              value={form.locality}
              onChange={(e) => setForm({ ...form, locality: e.target.value })}
              placeholder="e.g. Central Ward"
            />
            {fieldErrors.locality && <span className="field-error">{fieldErrors.locality}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="req-method">Preferred Contact Method</label>
            <select
              id="req-method"
              value={form.preferred_contact_method}
              onChange={(e) => setForm({ ...form, preferred_contact_method: e.target.value })}
            >
              <option value="phone">Phone</option>
              <option value="email">Email</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="req-phone">Contact Phone Number</label>
            <input
              id="req-phone"
              type="tel"
              required={form.preferred_contact_method === 'phone'}
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              placeholder="Confirm your phone number"
            />
            {fieldErrors.contact_phone && <span className="field-error">{fieldErrors.contact_phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="req-time">Preferred Time Window (optional)</label>
            <input
              id="req-time"
              type="text"
              value={form.preferred_time}
              onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
              placeholder="e.g. Tomorrow 10:00 AM - 12:00 PM"
            />
          </div>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.consent_accepted}
            onChange={(e) => setForm({ ...form, consent_accepted: e.target.checked })}
            required
          />
          <span>
            I confirm this is a <strong>non-emergency</strong> request and I consent to sharing my
            limited contact details only with the CareCircle administrator and the approved volunteer
            assigned to assist me.
          </span>
        </label>
        {fieldErrors.consent_accepted && <span className="field-error">{fieldErrors.consent_accepted}</span>}

        <div className="btn-group">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Assistance Request'}
          </button>
          <Link to="/my-requests" className="btn btn-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
