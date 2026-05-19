import { useState, useEffect } from 'react';
import api from '../api/axios';

const statusColors = {
  Pending: 'var(--warning)',
  'In Progress': 'var(--accent)',
  Resolved: 'var(--success)',
  Rejected: 'var(--danger)'
};

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/complaints?limit=100').then(res => {
      setComplaints(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;

  const byCat = complaints.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});

  const recent = [...complaints].slice(0, 5);

  if (loading) return (
    <div className="loading-center">
      <div className="spinner" />
      <span>Loading dashboard...</span>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of all civic complaints</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Complaints</span>
          <span className="stat-value" style={{ color: 'var(--accent)' }}>{total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pending</span>
          <span className="stat-value" style={{ color: 'var(--warning)' }}>{pending}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">In Progress</span>
          <span className="stat-value" style={{ color: 'var(--accent)' }}>{inProgress}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Resolved</span>
          <span className="stat-value" style={{ color: 'var(--success)' }}>{resolved}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <h3 className="card-header">Recent Complaints</h3>
          {recent.length === 0 ? (
            <div className="empty-state"><h3>No complaints yet</h3></div>
          ) : (
            recent.map(c => (
              <div key={c._id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--border)'
              }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{c.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{c.location} • {c.category}</div>
                </div>
                <span className={`badge badge-${c.status.toLowerCase().replace(' ', '')}`}>{c.status}</span>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h3 className="card-header">By Category</h3>
          {Object.keys(byCat).length === 0 ? (
            <div className="empty-state"><h3>No data yet</h3></div>
          ) : (
            Object.entries(byCat).map(([cat, count]) => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.85rem' }}>
                  <span>{cat}</span>
                  <span style={{ color: 'var(--muted)' }}>{count}</span>
                </div>
                <div style={{ height: 6, background: 'var(--surface2)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(count / total) * 100}%`,
                    height: '100%',
                    background: 'var(--accent)',
                    borderRadius: 4,
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
