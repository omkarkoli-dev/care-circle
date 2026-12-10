import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function QuickEmergencyFab() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="sos-fab"
        onClick={() => setOpen(true)}
        aria-label="Open quick emergency helpline panel"
      >
        <span aria-hidden="true">☎</span> Emergency 112
      </button>

      {open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-modal-title"
          onClick={() => setOpen(false)}
        >
          <div className="modal-card card-stack" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 id="sos-modal-title" style={{ margin: 0, color: 'var(--danger)' }}>
                Immediate Emergency Help
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setOpen(false)}
                aria-label="Close emergency dialog"
              >
                Close
              </button>
            </div>

            <div className="banner banner-danger" style={{ marginBottom: 0 }}>
              <strong>Do not wait for a CareCircle volunteer in an emergency.</strong> CareCircle does
              not dispatch ambulances or receive emergency calls. Contact official emergency services directly.
            </div>

            <div className="card-inset" style={{ textAlign: 'center' }}>
              <div className="muted" style={{ fontWeight: 700 }}>All-India Emergency Number (ERSS)</div>
              <div style={{ fontSize: '2.6rem', fontWeight: 900, color: 'var(--danger)', lineHeight: 1.15 }}>
                112
              </div>
              <p className="muted" style={{ margin: '0.25rem 0 0.85rem' }}>
                Police • Ambulance • Fire • 24x7 Distress Assistance
              </p>
              <a href="tel:112" className="btn btn-danger" style={{ width: '100%' }}>
                Call 112 Directly
              </a>
            </div>

            <div className="btn-group" style={{ justifyContent: 'space-between' }}>
              <Link to="/emergency" className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>
                View All Helplines
              </Link>
              <Link to="/hospitals" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>
                Find Local Hospitals
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
