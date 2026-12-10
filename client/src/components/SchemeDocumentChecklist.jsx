import React, { useEffect, useMemo, useState } from 'react';
import { useToast } from '../context/ToastContext';

const SCHEME_CHECKLISTS = {
  'ayushman-bharat-pm-jay': [
    'Government-issued photo ID (e.g., Aadhaar Card or Voter ID)',
    'Ration Card or official family identification document',
    'Active mobile number for official NHA portal OTP verification',
    'Previous hospitalisation or referral note (if already advised care)',
  ],
  'ayushman-vay-vandana-card': [
    'Official identity document showing age 70+ / date of birth (e.g., Aadhaar)',
    'Active mobile number for official NHA Beneficiary Portal e-KYC',
    'Recent passport-size photo or clear selfie for portal verification (if prompted)',
  ],
  'maharashtra-mjpjay': [
    'Maharashtra Ration Card (Yellow/Orange) or valid domicile proof',
    'Valid government photo ID (Aadhaar, PAN, or Voter ID)',
    'Doctor referral / diagnostic report when visiting a network hospital Aarogyamitra desk',
  ],
  'nphce-elderly-healthcare': [
    'Government photo ID for public hospital OPD registration',
    'Existing medical prescriptions or past test reports (for doctor review)',
    'Local address or contact details for OPD follow-up card',
  ],
};

function getChecklistItems(scheme) {
  if (SCHEME_CHECKLISTS[scheme.slug]) {
    return SCHEME_CHECKLISTS[scheme.slug];
  }
  return [
    'Valid government-issued photo ID',
    'Address / ration card or family identification document',
    'Active mobile number for official portal verification',
  ];
}

export default function SchemeDocumentChecklist({ scheme }) {
  const { addToast } = useToast();
  const storageKey = `cc_checklist_${scheme.slug}`;
  const items = useMemo(() => getChecklistItems(scheme), [scheme]);

  const [checked, setChecked] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checked));
    } catch {
      // ignore storage quota errors
    }
  }, [checked, storageKey]);

  const completedCount = items.filter((_, idx) => Boolean(checked[idx])).length;
  const pct = Math.round((completedCount / items.length) * 100);

  const toggleItem = (idx) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const resetChecklist = () => {
    setChecked({});
    addToast('Document checklist cleared.');
  };

  const copyChecklist = async () => {
    const lines = [
      `${scheme.name} — Document Preparation Checklist`,
      ...items.map((item, idx) => `${checked[idx] ? '[x]' : '[ ]'} ${item}`),
      '',
      `Official portal: ${scheme.official_url}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      addToast('Checklist copied to clipboard.');
    } catch {
      addToast('Could not copy automatically. You can print this page instead.', 'error');
    }
  };

  return (
    <section className="card-inset checklist-panel" aria-labelledby="checklist-heading">
      <div className="checklist-header">
        <div>
          <span className="badge badge-info">Interactive Preparation Tool</span>
          <h2 id="checklist-heading" style={{ marginTop: '0.4rem', marginBottom: '0.2rem' }}>
            Document Preparation Checklist
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Tick off items as you gather them. Your progress is saved only in this browser.
          </p>
        </div>
        <div className="checklist-counter" aria-live="polite">
          <strong>{completedCount}</strong> / {items.length} ready
        </div>
      </div>

      <div className="finder-progress-track" style={{ margin: '0.85rem 0 1rem' }}>
        <div className="finder-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <ul className="checklist-list">
        {items.map((item, idx) => {
          const isDone = Boolean(checked[idx]);
          return (
            <li key={item}>
              <label className={`checkbox-row checklist-row ${isDone ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggleItem(idx)}
                />
                <span>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="banner banner-warning" style={{ marginTop: '1rem', marginBottom: '0.85rem' }}>
        <strong>Safety Reminder:</strong> Never share OTPs, bank PINs, or original identity documents
        with unverified callers or third parties. Use only the official portal or hospital helpdesk.
      </div>

      <div className="btn-group">
        <button type="button" className="btn btn-outline btn-sm" onClick={copyChecklist}>
          Copy Checklist
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
          Print Page
        </button>
        {completedCount > 0 && (
          <button type="button" className="btn btn-outline btn-sm" onClick={resetChecklist}>
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
