import React from 'react';
import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="card card-stack">
      <h1>About CareCircle</h1>
      <p>
        CareCircle is a local-first neighbourhood healthcare information and senior citizen support
        platform created under the theme <strong>CINNOVA — Empowering Neighbourhood through Smart Solutions</strong>.
      </p>
      <p>
        It brings together local hospital and clinic directories, emergency helpline contacts,
        government health-scheme summaries, health-awareness guides, and a structured non-emergency
        community assistance workflow managed through approved volunteers.
      </p>
      <h2>What CareCircle Is Not</h2>
      <ul>
        <li>Not a hospital, clinic, or medical advice service.</li>
        <li>Not an ambulance service or emergency-response dispatcher.</li>
        <li>Not an official government portal and cannot determine scheme eligibility.</li>
      </ul>
      <div>
        <Link to="/" className="btn btn-primary btn-sm">Return Home</Link>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="card card-stack">
      <h1>Privacy &amp; Safety Notice</h1>
      <h2>Data Minimisation</h2>
      <p>
        CareCircle collects only the minimum contact information needed for non-emergency
        community assistance and personal reminders. We never ask for Aadhaar numbers, PAN cards,
        bank details, OTPs, passwords, medical diagnoses, or prescriptions.
      </p>
      <h2>How Your Information Is Protected</h2>
      <ul>
        <li>Residents can only view their own assistance requests and personal reminders.</li>
        <li>Only an admin-approved volunteer assigned to your specific request sees the minimum contact method you consented to share.</li>
        <li>Private requests and resident contact details are never displayed on public pages.</li>
        <li>Volunteers are strictly prohibited from handling cash, bank details, OTPs, passwords, identity documents, or medical treatment.</li>
      </ul>
      <div>
        <Link to="/community-help" className="btn btn-primary btn-sm">Go to Community Help</Link>
      </div>
    </div>
  );
}
