import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import AnimatedCounter from '../../components/AnimatedCounter';
import SkeletonCard from '../../components/SkeletonCard';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [audit, setAudit] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/admin/dashboard')
      .then((d) => {
        setStats(d.stats);
        setAudit(d.recentAudit || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="banner banner-danger">{error}</div>;
  if (!stats) return <SkeletonCard count={4} />;

  return (
    <div>
      <h1>Admin Dashboard Overview</h1>
      <p className="muted">Live operational statistics queried directly from the local SQLite database.</p>

      <div className="grid-4 section">
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.new_requests} /></div>
          <div className="stat-label">New Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.pending_volunteers} /></div>
          <div className="stat-label">Pending Volunteers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.assigned_requests} /></div>
          <div className="stat-label">Assigned / Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.completed_requests} /></div>
          <div className="stat-label">Completed Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.active_hospitals} /></div>
          <div className="stat-label">Published Hospitals</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.published_schemes} /></div>
          <div className="stat-label">Published Schemes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value"><AnimatedCounter value={stats.approved_volunteers} /></div>
          <div className="stat-label">Approved Volunteers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={stats.flagged_concerns > 0 ? { color: 'var(--danger)' } : {}}>
            <AnimatedCounter value={stats.flagged_concerns} />
          </div>
          <div className="stat-label">Flagged Concerns</div>
        </div>
      </div>

      <div className="btn-group section">
        <Link to="/admin/requests" className="btn btn-primary btn-sm">Manage Requests</Link>
        <Link to="/admin/volunteers" className="btn btn-secondary btn-sm">Review Volunteers</Link>
        <Link to="/admin/hospitals" className="btn btn-outline btn-sm">Manage Hospitals</Link>
      </div>

      <div className="card">
        <h2>Recent Audit Activity</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Summary</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((a) => (
                <tr key={a.id}>
                  <td>{formatDateTime(a.created_at)}</td>
                  <td><strong>{a.action}</strong></td>
                  <td>{a.actor_name || 'System'}</td>
                  <td>{a.summary || a.entity_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
