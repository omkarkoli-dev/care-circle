import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      const from = location.state?.from;
      if (from) return navigate(from, { replace: true });
      if (user.role === 'admin') return navigate('/admin', { replace: true });
      if (user.role === 'volunteer') return navigate('/volunteer/dashboard', { replace: true });
      return navigate('/my-requests', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      <h1>Log In to CareCircle</h1>
      <p className="lead">Access your assistance requests, personal reminders, or volunteer dashboard.</p>

      {error && <div className="banner banner-danger" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="form-group">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
        <p className="muted" style={{ margin: 0 }}>
          New resident? <Link to="/register">Create a Resident Account</Link>
          <br />
          Want to help neighbours? <Link to="/volunteer/register">Apply as a Volunteer</Link>
        </p>
      </form>
    </div>
  );
}
