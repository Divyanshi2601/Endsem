import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const badgeMap = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected'
};

export default function SearchLocation() {
  const { user } = useAuth();
  const [location, setLocation] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async e => {
    e.preventDefault();
    if (!location.trim()) return;
    setLoading(true);
    try {
      const res = await api.get(`/complaints/search?location=${encodeURIComponent(location)}`);
      setResults(res.data.data);
      setSearched(true);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Search Complaints</h1>
        <p className="page-subtitle">Find complaints by location</p>
      </div>

      <div className="card" style={{ maxWidth: 600, marginBottom: 24 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Enter location (e.g. Ghaziabad)"
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : '⌕ Search'}
          </button>
        </form>
      </div>

      {searched && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
            {results.length} result(s) for "{location}"
          </div>
          {results.length === 0 ? (
            <div className="empty-state">
              <h3>No complaints found</h3>
              <p>Try a different location name</p>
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
                  </tr>
                </thead>
                <tbody>
                  {results.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 500 }}>{c.title}</td>
                      {user?.role === 'admin' && (
                        <td>
                          <div style={{ fontWeight: 500 }}>{c.userId?.name || c.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{c.userId?.email || c.email}</div>
                        </td>
                      )}
                      <td>{c.category}</td>
                      <td>{c.location}</td>
                      <td><span className={`badge ${badgeMap[c.status]}`}>{c.status}</span></td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
