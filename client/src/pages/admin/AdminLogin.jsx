import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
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
      if (user.role !== 'admin') {
        await logout();
        setError('This login is restricted to authorised CareCircle administrators.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h1>Administrator Login</h1>
      <p className="lead">
        Authorised neighbourhood coordinators only. Public admin registration is disabled.
      </p>
      {error && <div className="banner banner-danger" role="alert">{error}</div>}
      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="form-group">
          <label htmlFor="admin-email">Admin Email</label>
          <input id="admin-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="admin-pw">Password</label>
          <input id="admin-pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign In as Admin'}
        </button>
      </form>
    </div>
  );
}
