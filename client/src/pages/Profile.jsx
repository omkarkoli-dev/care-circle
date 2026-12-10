import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    locality: user?.locality || '',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const data = await apiFetch('/auth/profile', { method: 'PATCH', body: profile });
      setUser(data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      const data = await apiFetch('/auth/change-password', { method: 'POST', body: pwForm });
      setPwMsg(data.message);
      setPwForm({ current_password: '', new_password: '' });
    } catch (err) {
      setPwErr(err.message);
    }
  };

  const deactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate your account? You will be logged out immediately.')) {
      return;
    }
    try {
      await apiFetch('/auth/deactivate', { method: 'POST' });
      await logout();
      navigate('/');
    } catch (err) {
      setProfileErr(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <h1>My Profile</h1>
      <p className="muted">Role: <strong>{user?.role}</strong> • Email: <strong>{user?.email}</strong></p>

      <form onSubmit={saveProfile} className="card form-grid section">
        <h2>Personal Details</h2>
        {profileMsg && <div className="banner banner-success">{profileMsg}</div>}
        {profileErr && <div className="banner banner-danger">{profileErr}</div>}

        <div className="form-group">
          <label htmlFor="prof-name">Full Name</label>
          <input
            id="prof-name"
            type="text"
            required
            value={profile.full_name}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label htmlFor="prof-phone">Phone Number</label>
          <input
            id="prof-phone"
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label htmlFor="prof-locality">Locality</label>
          <input
            id="prof-locality"
            type="text"
            value={profile.locality}
            onChange={(e) => setProfile({ ...profile, locality: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary">Save Changes</button>
      </form>

      <form onSubmit={changePassword} className="card form-grid section">
        <h2>Change Password</h2>
        {pwMsg && <div className="banner banner-success">{pwMsg}</div>}
        {pwErr && <div className="banner banner-danger">{pwErr}</div>}
        <div className="form-group">
          <label htmlFor="cur-pw">Current Password</label>
          <input
            id="cur-pw"
            type="password"
            required
            value={pwForm.current_password}
            onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label htmlFor="new-pw">New Password (minimum 8 characters)</label>
          <input
            id="new-pw"
            type="password"
            required
            minLength={8}
            value={pwForm.new_password}
            onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-secondary">Update Password</button>
      </form>

      {user?.role !== 'admin' && (
        <div className="card">
          <h2>Account Deactivation</h2>
          <p className="muted">
            You may deactivate your local demo account at any time if you no longer wish to use it.
          </p>
          <button type="button" className="btn btn-danger btn-sm" onClick={deactivate}>
            Deactivate My Account
          </button>
        </div>
      )}
    </div>
  );
}
