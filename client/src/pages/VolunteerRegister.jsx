import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { REQUEST_CATEGORY_LABELS } from '../utils/formatters';

export default function VolunteerRegister() {
  const { applyVolunteer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    locality: '',
    password: '',
    skills_categories: [],
    availability: '',
    motivation: '',
    consent_accepted: false,
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const toggleSkill = (key) => {
    setForm((prev) => ({
      ...prev,
      skills_categories: prev.skills_categories.includes(key)
        ? prev.skills_categories.filter((k) => k !== key)
        : [...prev.skills_categories, key],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await applyVolunteer(form);
      navigate('/volunteer/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <Link to="/community-help" className="breadcrumb">← Back to Community Help</Link>
      <h1>Volunteer Registration</h1>
      <p className="lead">
        Apply to assist neighbourhood senior citizens and families with non-emergency practical tasks.
      </p>

      <div className="banner banner-info">
        <strong>Approval Process:</strong> Submitting this form does not grant automatic access.
        A CareCircle administrator will review and approve your application before any tasks are assigned.
        We do not collect Aadhaar, bank details, or identity documents.
      </div>

      {error && <div className="banner banner-danger" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="vol-name">Full Name</label>
            <input id="vol-name" type="text" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            {fieldErrors.full_name && <span className="field-error">{fieldErrors.full_name}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="vol-email">Email Address</label>
            <input id="vol-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="vol-phone">Phone Number</label>
            <input id="vol-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="vol-locality">Locality / Neighbourhood</label>
            <input id="vol-locality" type="text" required value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
            {fieldErrors.locality && <span className="field-error">{fieldErrors.locality}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="vol-pw">Create Password (minimum 8 characters)</label>
          <input id="vol-pw" type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <fieldset style={{ border: '1.5px solid var(--border)', borderRadius: '8px', padding: '1rem' }}>
          <legend style={{ fontWeight: 700, padding: '0 0.4rem' }}>Assistance Categories You Can Support</legend>
          <div className="card-stack" style={{ gap: '0.5rem' }}>
            {Object.entries(REQUEST_CATEGORY_LABELS).map(([k, label]) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <input
                  type="checkbox"
                  checked={form.skills_categories.includes(k)}
                  onChange={() => toggleSkill(k)}
                  style={{ width: '20px', height: '20px' }}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {fieldErrors.skills_categories && <span className="field-error">{fieldErrors.skills_categories}</span>}
        </fieldset>

        <div className="form-group">
          <label htmlFor="vol-avail">Availability</label>
          <input
            id="vol-avail"
            type="text"
            required
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            placeholder="e.g. Weekday mornings 9 AM - 12 PM, Saturdays"
          />
          {fieldErrors.availability && <span className="field-error">{fieldErrors.availability}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="vol-mot">Short Motivation / Experience</label>
          <textarea
            id="vol-mot"
            required
            value={form.motivation}
            onChange={(e) => setForm({ ...form, motivation: e.target.value })}
            placeholder="Share briefly why you want to help neighbours..."
          />
          {fieldErrors.motivation && <span className="field-error">{fieldErrors.motivation}</span>}
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.consent_accepted}
            onChange={(e) => setForm({ ...form, consent_accepted: e.target.checked })}
            required
          />
          <span>
            I agree to the CareCircle Volunteer Code of Conduct: I will only assist with non-emergency
            tasks, protect resident privacy, and never handle cash, OTPs, passwords, bank details,
            identity documents, or medical treatment.
          </span>
        </label>
        {fieldErrors.consent_accepted && <span className="field-error">{fieldErrors.consent_accepted}</span>}

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Submitting Application...' : 'Submit Volunteer Application'}
        </button>
      </form>
    </div>
  );
}
