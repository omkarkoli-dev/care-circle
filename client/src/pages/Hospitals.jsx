import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { FACILITY_TYPE_LABELS, getMapSearchUrl } from '../utils/formatters';
import DisclaimerBanner from '../components/DisclaimerBanner';
import SkeletonCard from '../components/SkeletonCard';

export default function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [type, setType] = useState('');
  const [locality, setLocality] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q), 220);
    return () => clearTimeout(timer);
  }, [q]);

  const loadHospitals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (debouncedQ.trim()) params.set('q', debouncedQ.trim());
      if (type) params.set('type', type);
      if (locality) params.set('locality', locality);
      if (verifiedOnly) params.set('verified', 'true');
      const data = await apiFetch(`/hospitals?${params.toString()}`);
      setHospitals(data.hospitals || []);
      setLocalities(data.localities || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, type, locality, verifiedOnly]);

  useEffect(() => {
    loadHospitals();
  }, [loadHospitals]);

  return (
    <div>
      <h1>Hospitals &amp; Clinics Directory</h1>
      <p className="lead">
        Search neighbourhood healthcare facilities live by name, locality, service, or facility type.
      </p>
      <DisclaimerBanner variant="info" />

      {/* Tactile Neumorphic Quick-Filter Pills */}
      <div className="filter-pills" role="group" aria-label="Quick filter by facility type">
        <button
          type="button"
          className={`filter-pill ${type === '' ? 'active' : ''}`}
          onClick={() => setType('')}
        >
          All Facilities
        </button>
        {Object.entries(FACILITY_TYPE_LABELS).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`filter-pill ${type === k ? 'active' : ''}`}
            onClick={() => setType(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card section">
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="hospital-search">Live Search (name, locality or service)</label>
            <input
              id="hospital-search"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Type e.g. Clinic, Central Ward, X-Ray..."
            />
          </div>
          <div className="form-group">
            <label htmlFor="hospital-locality">Filter by Locality</label>
            <select id="hospital-locality" value={locality} onChange={(e) => setLocality(e.target.value)}>
              <option value="">All localities</option>
              {localities.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
          <label className="checkbox-row" style={{ padding: '0.5rem 0.9rem' }}>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            <span>Show verified listings only</span>
          </label>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setQ('');
              setType('');
              setLocality('');
              setVerifiedOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      </div>

      {error && <div className="banner banner-danger" role="alert">{error}</div>}

      {loading ? (
        <SkeletonCard count={4} />
      ) : hospitals.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>
            <strong>No matching facilities found.</strong> Try another name or locality.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {hospitals.map((h) => (
            <article key={h.id} className="card card-interactive card-stack">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="badge badge-info">{FACILITY_TYPE_LABELS[h.facility_type]}</span>
                {h.is_demo || !h.verified_at ? (
                  <span className="badge badge-demo">⚠ Sample data — not verified</span>
                ) : (
                  <span className="badge badge-verified">✓ Checked {h.verified_at}</span>
                )}
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{h.name}</h2>
                <p className="muted" style={{ margin: 0 }}>{h.address}, {h.locality}, {h.city}</p>
              </div>
              {h.services?.length > 0 && (
                <div className="btn-group" style={{ gap: '0.4rem' }}>
                  {h.services.slice(0, 3).map((svc) => (
                    <span key={svc} className="badge badge-neutral" style={{ fontSize: '0.78rem' }}>{svc}</span>
                  ))}
                </div>
              )}
              <div className="btn-group">
                <Link to={`/hospitals/${h.slug}`} className="btn btn-primary btn-sm">View Details</Link>
                {h.phone && !h.is_demo && h.verified_at && (
                  <a href={`tel:${h.phone}`} className="btn btn-secondary btn-sm">Call</a>
                )}
                <a
                  href={getMapSearchUrl(h.address, h.city, h.state)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Directions ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
