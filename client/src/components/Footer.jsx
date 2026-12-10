import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3>CareCircle</h3>
            <p>
              Your Health, Your Community, Our Care. A local-first neighbourhood healthcare information
              and non-emergency community assistance platform.
            </p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <div className="card-stack" style={{ gap: '0.4rem' }}>
              <Link to="/hospitals">Hospitals &amp; Clinics</Link>
              <Link to="/emergency">Emergency Contacts</Link>
              <Link to="/schemes">Government Health Schemes</Link>
              <Link to="/community-help">Community Assistance</Link>
              <Link to="/wellness">Health &amp; Wellness</Link>
            </div>
          </div>
          <div>
            <h3>Trust &amp; Safety</h3>
            <div className="card-stack" style={{ gap: '0.4rem' }}>
              <Link to="/about">About CareCircle</Link>
              <Link to="/privacy">Privacy &amp; Safety Notice</Link>
              <Link to="/volunteer/register">Become a Volunteer</Link>
              <Link to="/admin/login">Administrator Login</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <strong>Disclaimer:</strong> CareCircle is a student prototype and community information platform.
          It is not a hospital, ambulance dispatcher, medical advice provider, or government portal. For any
          medical emergency, dial <strong>112</strong> directly.
        </div>
      </div>
    </footer>
  );
}
