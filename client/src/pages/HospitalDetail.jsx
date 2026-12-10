import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { FACILITY_TYPE_LABELS, getMapSearchUrl } from '../utils/formatters';

export default function HospitalDetail() {
  const { slug } = useParams();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/hospitals/${slug}`)
      .then((data) => setHospital(data.hospital))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p>Loading facility details...</p>;
  if (error || !hospital) {
    return (
      <div>
        <Link to="/hospitals" className="breadcrumb">← Back to Hospitals Directory</Link>
        <div className="banner banner-danger" role="alert">{error || 'Facility not found.'}</div>
      </div>
    );
  }

  const canCall = Boolean(hospital.phone && !hospital.is_demo && hospital.verified_at);

  return (
    <div>
      <Link to="/hospitals" className="breadcrumb">← Back to Hospitals Directory</Link>

      <article className="card card-stack">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="badge badge-info">{FACILITY_TYPE_LABELS[hospital.facility_type]}</span>
          {hospital.is_demo || !hospital.verified_at ? (
            <span className="badge badge-demo">⚠ Sample data — not verified</span>
          ) : (
            <span className="badge badge-verified">✓ Information last checked: {hospital.verified_at}</span>
          )}
        </div>

        <h1>{hospital.name}</h1>

        {hospital.is_demo && (
          <div className="banner banner-warning">
            <strong>Demonstration Listing:</strong> This record is synthetic sample data for local demonstration.
            Do not rely on it for real medical visits. Administrators can add verified local facilities in the Admin Dashboard.
          </div>
        )}

        <div className="grid-2">
          <div>
            <h3>Location</h3>
            <p>{hospital.address}</p>
            <p className="muted">
              {hospital.locality}, {hospital.city}, {hospital.state} {hospital.pincode || ''}
            </p>
          </div>
          <div>
            <h3>Contact &amp; Hours</h3>
            <p>
              <strong>Phone:</strong>{' '}
              {canCall ? hospital.phone : 'Not verified yet (click-to-call disabled for unverified entries)'}
            </p>
            {hospital.opening_hours_text && (
              <p><strong>Opening / OPD Hours:</strong> {hospital.opening_hours_text}</p>
            )}
            {hospital.website_url && (
              <p>
                <strong>Official Website:</strong>{' '}
                <a href={hospital.website_url} target="_blank" rel="noopener noreferrer">
                  {hospital.website_url}
                </a>
              </p>
            )}
          </div>
        </div>

        {hospital.emergency_facility_note && (
          <div>
            <h3>Emergency Facility Note</h3>
            <p>{hospital.emergency_facility_note}</p>
          </div>
        )}

        {hospital.services?.length > 0 && (
          <div>
            <h3>Listed Services &amp; Departments</h3>
            <div className="btn-group">
              {hospital.services.map((s) => (
                <span key={s} className="badge badge-neutral">{s}</span>
              ))}
            </div>
          </div>
        )}

        <div className="banner banner-info">
          <strong>Source &amp; Verification:</strong>{' '}
          {hospital.source_url ? (
            <a href={hospital.source_url} target="_blank" rel="noopener noreferrer">{hospital.source_url}</a>
          ) : (
            'No external source recorded yet (sample demonstration entry).'
          )}
          <br />
          CareCircle does not guarantee real-time bed availability or doctor schedules. Please confirm directly before visiting.
        </div>

        <div className="btn-group">
          {canCall && (
            <a href={`tel:${hospital.phone}`} className="btn btn-primary">Call {hospital.phone}</a>
          )}
          <a
            href={getMapSearchUrl(hospital.address, hospital.city, hospital.state)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            Open Directions on External Map
          </a>
          <Link to="/hospitals" className="btn btn-outline">Back to Directory</Link>
        </div>
      </article>
    </div>
  );
}
