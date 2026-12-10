import React from 'react';
import { Link } from 'react-router-dom';

export default function DisclaimerBanner({ variant = 'emergency' }) {
  if (variant === 'emergency') {
    return (
      <div className="banner banner-danger" role="alert">
        <strong>Medical Emergency Notice:</strong> CareCircle is not an emergency service or ambulance dispatcher.
        For an immediate emergency, call <strong>112</strong> or visit official emergency services directly.{' '}
        <Link to="/emergency">View Emergency Contacts</Link>
      </div>
    );
  }

  return (
    <div className="banner banner-warning" role="note">
      <strong>Information Notice:</strong> CareCircle provides community information for convenience only. It does
      not offer medical diagnosis, prescribe medicines, guarantee hospital bed availability, or determine
      government scheme eligibility.
    </div>
  );
}
