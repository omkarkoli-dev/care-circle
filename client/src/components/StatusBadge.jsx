import React from 'react';
import { REQUEST_STATUS_LABELS, ASSIGNMENT_STATUS_LABELS } from '../utils/formatters';

export default function StatusBadge({ status, type = 'request' }) {
  const map = type === 'assignment' ? ASSIGNMENT_STATUS_LABELS : REQUEST_STATUS_LABELS;
  const label = map[status] || status;

  let variant = 'badge-neutral';
  let symbol = '●';

  if (['completed', 'approved'].includes(status)) {
    variant = 'badge-verified';
    symbol = '✓';
  } else if (['assigned', 'accepted', 'in_progress'].includes(status)) {
    variant = 'badge-info';
    symbol = '▶';
  } else if (['pending_review', 'pending'].includes(status)) {
    variant = 'badge-demo';
    symbol = '◷';
  } else if (['rejected', 'cancelled', 'suspended', 'declined', 'concern_reported'].includes(status)) {
    variant = 'badge-danger';
    symbol = '!';
  }

  return (
    <span className={`badge ${variant}`}>
      <span aria-hidden="true">{symbol}</span>
      {label}
    </span>
  );
}
