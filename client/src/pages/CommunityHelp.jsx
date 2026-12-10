import React from 'react';
import { Link } from 'react-router-dom';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function CommunityHelp() {
  return (
    <div>
      <h1>Community Assistance</h1>
      <p className="lead">
        Safe, structured, <strong>non-emergency practical assistance</strong> coordinated by
        neighbourhood administrators and admin-approved community volunteers.
      </p>

      <DisclaimerBanner variant="emergency" />

      <div className="grid-2 section">
        <div className="card card-stack">
          <h2>Need Practical Help?</h2>
          <p>
            Submit a private request for help finding local facilities, navigating official online
            health portals, or senior digital assistance.
          </p>
          <div>
            <Link to="/community-help/request" className="btn btn-primary">I Need Help</Link>
          </div>
          <p className="muted" style={{ margin: 0 }}>Resident login required so your request stays private.</p>
        </div>

        <div className="card card-stack">
          <h2>Want to Help Your Neighbourhood?</h2>
          <p>
            Apply to become a community volunteer. Every volunteer application is reviewed and
            approved by a CareCircle administrator before tasks are assigned.
          </p>
          <div>
            <Link to="/volunteer/register" className="btn btn-secondary">I Want to Volunteer</Link>
          </div>
          <p className="muted" style={{ margin: 0 }}>Registration requires admin review; approval is not automatic.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>What Volunteers Can Help With</h2>
          <ul>
            <li>Help finding a nearby healthcare facility or diagnostic centre.</li>
            <li>Non-emergency appointment-booking guidance.</li>
            <li>Help understanding how to access an official online health service.</li>
            <li>General digital assistance for senior citizens.</li>
          </ul>
        </div>
        <div className="card">
          <h2>Strictly Not Allowed</h2>
          <ul>
            <li>Medical diagnosis, clinical treatment, or emergency response.</li>
            <li>Administering medicines or handling prescriptions.</li>
            <li>Transporting a person during a medical emergency.</li>
            <li>Handling cash, bank credentials, OTPs, passwords, or Aadhaar/identity documents.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
