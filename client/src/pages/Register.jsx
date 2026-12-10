import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { registerResident } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    locality: '',
    password: '',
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
      await registerResident(form);
      navigate('/my-requests', { replace: true });
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <h1>Resident Registration</h1>
      <p className="lead">
        Create a resident account to submit non-emergency assistance requests and save personal reminders.
      </p>

      <div className="banner banner-info">
        <strong>Privacy First:</strong> We only ask for basic contact details. We never ask for
        Aadhaar numbers, bank credentials, medical diagnoses, or prescriptions.
      </div>

      {error && <div className="banner banner-danger" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="form-group">
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            type="text"
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
          {fieldErrors.full_name && <span className="field-error">{fieldErrors.full_name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-phone">Phone Number (optional)</label>
          <input
            id="reg-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Used only if you request phone contact"
          />
          {fieldErrors.phone && <span className="field-error">{fieldErrors.phone}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-locality">Locality / Neighbourhood</label>
          <input
            id="reg-locality"
            type="text"
            value={form.locality}
            onChange={(e) => setForm({ ...form, locality: e.target.value })}
            placeholder="e.g. Central Ward"
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-password">Password (minimum 8 characters)</label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create Resident Account'}
        </button>

        <p className="muted" style={{ margin: 0 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
