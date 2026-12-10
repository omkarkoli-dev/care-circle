import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AccessibilityBar from './AccessibilityBar';
import { openCommandPalette } from './CommandPalette';

export default function Header() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setMenuOpen(false);

  const handleLogout = async () => {
    close();
    await logout();
    addToast('You have been logged out safely.');
    navigate('/');
  };

  return (
    <>
      <AccessibilityBar />
      <header className="site-header">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="container header-inner">
          <Link to="/" className="brand" onClick={close}>
            <span className="brand-logo-wrap">
              <img src="/icons/carecircle-logo.svg" alt="" width="34" height="34" />
            </span>
            <span>CareCircle</span>
          </Link>

          <button
            type="button"
            className="cmd-trigger-btn"
            onClick={() => {
              close();
              openCommandPalette();
            }}
            aria-label="Open global search (Ctrl+K)"
          >
            <span aria-hidden="true">🔍</span>
            <span className="cmd-trigger-label">Search</span>
            <kbd className="cmd-kbd">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕ Close' : '☰ Menu'}
          </button>

          <nav id="primary-navigation" aria-label="Primary" className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {user?.role === 'admin' ? (
              <>
                <NavLink to="/admin" end onClick={close}>Admin Overview</NavLink>
                <NavLink to="/admin/requests" onClick={close}>Requests</NavLink>
                <NavLink to="/admin/volunteers" onClick={close}>Volunteers</NavLink>
                <NavLink to="/admin/hospitals" onClick={close}>Hospitals</NavLink>
                <NavLink to="/admin/schemes" onClick={close}>Schemes</NavLink>
                <NavLink to="/admin/helplines" onClick={close}>Helplines</NavLink>
                <NavLink to="/admin/articles" onClick={close}>Articles</NavLink>
                <button type="button" className="nav-btn" onClick={handleLogout}>Logout</button>
              </>
            ) : user?.role === 'volunteer' ? (
              <>
                <NavLink to="/volunteer/dashboard" onClick={close}>Volunteer Dashboard</NavLink>
                <NavLink to="/hospitals" onClick={close}>Hospitals</NavLink>
                <NavLink to="/emergency" className="nav-emergency" onClick={close}>Emergency</NavLink>
                <NavLink to="/profile" onClick={close}>My Profile</NavLink>
                <button type="button" className="nav-btn" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <NavLink to="/" end onClick={close}>Home</NavLink>
                <NavLink to="/hospitals" onClick={close}>Hospitals</NavLink>
                <NavLink to="/emergency" className="nav-emergency" onClick={close}>Emergency 112</NavLink>
                <NavLink to="/schemes" onClick={close}>Schemes</NavLink>
                <NavLink to="/community-help" onClick={close}>Community Help</NavLink>
                <NavLink to="/wellness" onClick={close}>Wellness</NavLink>
                {user ? (
                  <>
                    <NavLink to="/my-requests" onClick={close}>My Requests</NavLink>
                    <NavLink to="/reminders" onClick={close}>Reminders</NavLink>
                    <NavLink to="/profile" onClick={close}>Profile</NavLink>
                    <button type="button" className="nav-btn" onClick={handleLogout}>Logout</button>
                  </>
                ) : (
                  <>
                    <NavLink to="/login" onClick={close}>Login</NavLink>
                    <NavLink to="/register" onClick={close}>Register</NavLink>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
