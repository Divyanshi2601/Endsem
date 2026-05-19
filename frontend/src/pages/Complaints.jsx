import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['', 'Water Supply', 'Electricity', 'Roads', 'Garbage', 'Sanitation', 'Other'];
const STATUSES = ['', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

const badgeMap = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected'
};

export default function Complaints() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set('category', category);
      if (status) params.set('status', status);
      const res = await api.get(`/complaints?${params}`);
      setComplaints(res.data.data);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [category, status]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const openDetail = c => { setSelected(c); setNewStatus(c.status); };
  const closeModal = () => setSelected(null);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await api.put(`/complaints/${selected._id}`, { status: newStatus });
      toast.success('Status updated!');
      fetchComplaints();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      toast.success('Complaint deleted');
      fetchComplaints();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">All Complaints</h1>
        <p className="page-subtitle">{complaints.length} complaint(s) found</p>
      </div>

      <div className="filter-bar">
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
        <button className="btn btn-secondary btn-sm" onClick={fetchComplaints}>↻ Refresh</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-center"><div className="spinner" /><span>Loading...</span></div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h3>No complaints found</h3>
            <p>Try changing your filters</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  {user?.role === 'admin' && <th>Filer</th>}
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c._id}>
                    <td style={{ maxWidth: 180 }}>
                      <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </div>
                    </td>
                    {user?.role === 'admin' && (
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.userId?.name || c.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{c.userId?.email || c.email}</div>
                      </td>
                    )}
                    <td><span className="badge badge-medium">{c.category}</span></td>
                    <td>{c.location}</td>
                    <td><span className={`badge ${badgeMap[c.status]}`}>{c.status}</span></td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => openDetail(c)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span>{selected.title}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16, fontSize: '0.85rem' }}>
              {user?.role === 'admin' && (
                <>
                  <div><span style={{ color: 'var(--muted)' }}>Filed By: </span>{selected.userId?.name || selected.name}</div>
                  <div><span style={{ color: 'var(--muted)' }}>Email: </span>{selected.userId?.email || selected.email}</div>
                </>
              )}
              <div><span style={{ color: 'var(--muted)' }}>Category: </span>{selected.category}</div>
              <div><span style={{ color: 'var(--muted)' }}>Location: </span>{selected.location}</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>DESCRIPTION</div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{selected.description}</p>
            </div>

            {selected.aiResponse && (
              <div className="ai-panel" style={{ marginBottom: 16 }}>
                <div className="ai-label">📩 ADMIN REPLY</div>
                <p className="ai-response-text" style={{ fontSize: '0.9rem', marginBottom: 0 }}>{selected.aiResponse}</p>
              </div>
            )}

            {user?.role === 'admin' && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                    {STATUSES.filter(s => s).map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button className="btn btn-primary btn-sm" onClick={handleStatusUpdate} disabled={updating}>
                    {updating ? <span className="spinner" /> : 'Update Status'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(selected._id)}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
