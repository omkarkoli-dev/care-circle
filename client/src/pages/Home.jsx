import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { FACILITY_TYPE_LABELS } from '../utils/formatters';
import { useReveal } from '../hooks/useReveal';
import DisclaimerBanner from '../components/DisclaimerBanner';
import SkeletonCard from '../components/SkeletonCard';
import { openCommandPalette } from '../components/CommandPalette';

const SERVICES = [
  {
    icon: '🏥',
    title: 'Find Hospitals & Clinics',
    desc: 'Search local government hospitals, private hospitals, clinics, and diagnostic centres.',
    to: '/hospitals',
    cta: 'Browse Directory',
  },
  {
    icon: '☎',
    title: 'Emergency Contacts',
    desc: 'Quick, high-contrast access to verified emergency helpline numbers and click-to-call links.',
    to: '/emergency',
    cta: 'View Helplines',
  },
  {
    icon: '📋',
    title: 'Government Health Schemes',
    desc: 'Plain-language summaries of public health schemes with links to official government portals.',
    to: '/schemes',
    cta: 'View Schemes',
  },
  {
    icon: '🤝',
    title: 'Community Assistance',
    desc: 'Request non-emergency practical help from admin-approved neighbourhood volunteers.',
    to: '/community-help',
    cta: 'Get Support',
  },
  {
    icon: '💚',
    title: 'Health & Wellness',
    desc: 'Read simple educational guides on healthy ageing, hydration, fall prevention, and digital safety.',
    to: '/wellness',
    cta: 'Read Articles',
  },
  {
    icon: '⏰',
    title: 'My Reminders',
    desc: 'Keep track of your own doctor appointments and self-entered schedules privately (login required).',
    to: '/reminders',
    cta: 'Open Reminders',
  },
];

export default function Home() {
  const [hospitals, setHospitals] = useState([]);
  const [helplines, setHelplines] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useReveal(loading);

  useEffect(() => {
    Promise.all([
      apiFetch('/hospitals').catch(() => ({ hospitals: [] })),
      apiFetch('/helplines').catch(() => ({ helplines: [] })),
      apiFetch('/schemes').catch(() => ({ schemes: [] })),
    ])
      .then(([h, hp, s]) => {
        setHospitals((h.hospitals || []).slice(0, 3));
        setHelplines((hp.helplines || []).slice(0, 3));
        setSchemes((s.schemes || []).slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero" aria-labelledby="hero-heading">
        <div>
          <span className="hero-eyebrow">
            <span aria-hidden="true">✦</span> CareCircle v2.0 • Local-First Neighbourhood Care
          </span>
          <h1 id="hero-heading">Your Health, Your Community, Our Care.</h1>
          <p className="lead">
            CareCircle brings neighbourhood healthcare facility information, emergency contacts,
            government health-scheme guidance, and safe non-emergency volunteer assistance together
            in one calm, accessible place.
          </p>
          <div className="btn-group">
            <button type="button" className="btn btn-primary" onClick={openCommandPalette}>
              🔍 Quick Search (Ctrl+K)
            </button>
            <Link to="/hospitals" className="btn btn-outline">Explore Hospitals</Link>
            <Link to="/emergency" className="btn btn-danger">Emergency Help</Link>
            <Link to="/schemes" className="btn btn-secondary">Scheme Finder</Link>
          </div>
        </div>
        <div className="hero-visual-frame">
          <img
            src="/images/community-care.svg"
            alt="Illustration showing a neighbourhood health clinic and a community volunteer helping a senior citizen"
          />
        </div>
      </section>

      <DisclaimerBanner variant="emergency" />

      <section className="section reveal" aria-labelledby="services-heading">
        <h2 id="services-heading">How CareCircle Can Help You</h2>
        <div className="grid-3">
          {SERVICES.map((item, idx) => (
            <article
              key={item.to}
              className={`card card-interactive reveal reveal-delay-${(idx % 3) + 1}`}
            >
              <div className="neu-icon-orb" aria-hidden="true">{item.icon}</div>
              <h3>{item.title}</h3>
              <p className="muted">{item.desc}</p>
              <Link to={item.to} className="btn btn-outline btn-sm">{item.cta} →</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section reveal" aria-labelledby="how-it-works">
        <h2 id="how-it-works">How CareCircle Works</h2>
        <div className="grid-3">
          <div className="card card-interactive reveal reveal-delay-1">
            <span className="badge badge-info">Step 1</span>
            <h3 style={{ marginTop: '0.75rem' }}>Find Info or Submit a Request</h3>
            <p className="muted">
              Browse local healthcare directories and official scheme links, or log in to submit a
              non-emergency assistance request.
            </p>
          </div>
          <div className="card card-interactive reveal reveal-delay-2">
            <span className="badge badge-info">Step 2</span>
            <h3 style={{ marginTop: '0.75rem' }}>Coordinator Reviews &amp; Assigns</h3>
            <p className="muted">
              A neighbourhood administrator reviews every request and assigns an approved local
              volunteer suited to the task.
            </p>
          </div>
          <div className="card card-interactive reveal reveal-delay-3">
            <span className="badge badge-info">Step 3</span>
            <h3 style={{ marginTop: '0.75rem' }}>Track Progress Safely</h3>
            <p className="muted">
              Follow updates privately in My Requests using your unique reference code while your
              personal details stay protected.
            </p>
          </div>
        </div>
      </section>

      <section className="section reveal" aria-labelledby="featured-hospitals">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <h2 id="featured-hospitals" style={{ margin: 0 }}>Local Healthcare Listings</h2>
          <Link to="/hospitals" className="btn btn-outline btn-sm">View all facilities →</Link>
        </div>
        {loading ? (
          <SkeletonCard count={3} />
        ) : (
          <div className="grid-3">
            {hospitals.map((h) => (
              <article key={h.id} className="card card-interactive">
                <div style={{ marginBottom: '0.6rem' }}>
                  {h.is_demo ? (
                    <span className="badge badge-demo">⚠ Sample data — not verified</span>
                  ) : (
                    <span className="badge badge-verified">✓ Verified {h.verified_at}</span>
                  )}
                </div>
                <h3>{h.name}</h3>
                <p className="muted">{FACILITY_TYPE_LABELS[h.facility_type]} • {h.locality}</p>
                <Link to={`/hospitals/${h.slug}`} className="btn btn-secondary btn-sm">View Details</Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {!loading && helplines.length > 0 && (
        <section className="section reveal" aria-labelledby="featured-helplines">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <h2 id="featured-helplines" style={{ margin: 0 }}>Important Helplines</h2>
            <Link to="/emergency" className="btn btn-outline btn-sm">All emergency contacts →</Link>
          </div>
          <div className="grid-3">
            {helplines.map((hp) => (
              <article key={hp.id} className="card card-interactive">
                <h3>{hp.service_name}</h3>
                <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--danger)', margin: '0.35rem 0' }}>
                  {hp.phone_number}
                </p>
                <p className="muted">{hp.region} • {hp.operating_hours || 'Check hours'}</p>
                {hp.is_demo ? (
                  <span className="badge badge-demo">⚠ Sample placeholder</span>
                ) : (
                  <a href={`tel:${hp.phone_number}`} className="btn btn-danger btn-sm">Call {hp.phone_number}</a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {!loading && schemes.length > 0 && (
        <section className="section reveal" aria-labelledby="featured-schemes">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <h2 id="featured-schemes" style={{ margin: 0 }}>Government Health Schemes</h2>
            <Link to="/schemes" className="btn btn-outline btn-sm">View all schemes →</Link>
          </div>
          <div className="grid-3">
            {schemes.map((s) => (
              <article key={s.id} className="card card-interactive">
                <h3>{s.name}</h3>
                <p className="muted">{s.summary}</p>
                <Link to={`/schemes/${s.slug}`} className="btn btn-secondary btn-sm">Read More →</Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
