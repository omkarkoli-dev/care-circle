import React from 'react';

const STEPS = [
  { key: 'pending_review', label: 'Submitted' },
  { key: 'approved', label: 'Reviewed' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export default function ProgressStepper({ status }) {
  if (['rejected', 'cancelled'].includes(status)) {
    return (
      <div className="banner banner-danger" style={{ marginBottom: 0 }}>
        This request is closed with status: <strong>{status.toUpperCase()}</strong>.
      </div>
    );
  }

  const activeIdx = Math.max(0, STEPS.findIndex((s) => s.key === status));

  return (
    <div className="stepper" role="list" aria-label="Request progress steps">
      {STEPS.map((step, idx) => {
        const isDone = idx < activeIdx || status === 'completed';
        const isCurrent = idx === activeIdx && status !== 'completed';
        return (
          <div
            key={step.key}
            role="listitem"
            className={`step-item ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
          >
            <div className="step-dot" aria-hidden="true">
              {isDone ? '✓' : idx + 1}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}
