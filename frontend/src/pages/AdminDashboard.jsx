import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalComplaints: 0,
    criticalComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0
  });
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const complaintsRes = await api.get('/complaints');

      const allComplaints = complaintsRes.data.data || [];
      
      const critical = allComplaints.filter(c => c.aiPriority === 'Critical').length;
      const resolved = allComplaints.filter(c => c.status === 'resolved').length;
      const pending = allComplaints.length - resolved;

      setStats({
        totalComplaints: allComplaints.length,
        criticalComplaints: critical,
        resolvedComplaints: resolved,
        pendingComplaints: pending
      });

      setComplaints(allComplaints);
    } catch (err) {
      toast.error('Failed to fetch admin data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDetail = (complaint) => {
    setSelected(complaint);
    setNewStatus(complaint.status);
    setReplyText(complaint.aiResponse || '');
  };

  const closeModal = () => {
    setSelected(null);
    setReplyText('');
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await api.put(`/complaints/${selected._id}`, { status: newStatus });
      toast.success('Status updated!');
      fetchAdminData();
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
      fetchAdminData();
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAnalyzeComplaint = async (complaint = selected) => {
    if (!complaint) return;
    setAnalyzing(true);
    try {
      const res = await api.post('/ai/analyze', {
        complaintId: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      toast.success('🤖 AI analysis complete!');
      const aiResult = res.data.data;
      const updatedComplaint = {
        ...complaint,
        aiPriority: aiResult.priority,
        aiDepartment: aiResult.department,
        aiSummary: aiResult.summary,
        aiResponse: aiResult.autoResponse,
        aiDetails: {
          priority_reason: aiResult.priority_reason,
          department_reasoning: aiResult.department_reasoning,
          estimated_resolution_time: aiResult.estimated_resolution_time,
          action_items: aiResult.action_items
        }
      };
      setSelected(updatedComplaint);
      setReplyText(aiResult.autoResponse || '');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI analysis failed');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveAIReply = async () => {
    if (!selected) return;
    if (!replyText.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    setSavingReply(true);
    try {
      const res = await api.put(`/complaints/${selected._id}/ai-reply`, {
        aiResponse: replyText
      });

      toast.success('AI reply sent to the user');
      setSelected(res.data.data);
      setReplyText(res.data.data.aiResponse || '');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save reply');
      console.error(err);
    } finally {
      setSavingReply(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page" style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: 'var(--text)' }}>
        📊 Admin Dashboard
      </h1>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent) 0%, rgba(99, 102, 241, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            Total Complaints
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text)' }}>
            {stats.totalComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ff6b6b 0%, rgba(255, 107, 107, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            🔴 Critical Priority
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff6b6b' }}>
            {stats.criticalComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #51cf66 0%, rgba(81, 207, 102, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            ✓ Resolved
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#51cf66' }}>
            {stats.resolvedComplaints}
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ffd43b 0%, rgba(255, 212, 59, 0.2) 100%)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <div style={{ color: '#ffffff', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            ⏳ Pending Review
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffd43b' }}>
            {stats.pendingComplaints}
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div style={{
        background: '#191B3F',
        borderRadius: '0.75rem',
        border: '1px solid var(--border)',
        padding: '1.5rem',
        overflowX: 'auto'
      }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text)' }}>
          📋 All Complaints
        </h2>
        
        {complaints.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
            No complaints yet
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>ID</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Filer</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Title</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Category</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Priority</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Department</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--muted)', fontWeight: 600, fontSize: '0.875rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint, idx) => {
                const priorityColors = {
                  'Critical': '#ff6b6b',
                  'High': '#ff922b',
                  'Medium': '#ffd43b',
                  'Low': '#51cf66'
                };
                const statusColors = {
                  'resolved': '#51cf66',
                  'in-progress': '#4dabf7',
                  'open': '#a8a8a8'
                };

                return (
                  <tr 
                    key={complaint._id} 
                    onClick={() => openDetail(complaint)}
                    style={{
                      borderBottom: '1px solid var(--border)',
                      backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.1)',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.1)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.1)'}
                  >
                    <td style={{ padding: '1rem', color: 'var(--text)', fontSize: '0.875rem' }}>
                      {complaint._id.slice(-6)}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text)' }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                        {complaint.userId?.name || complaint.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                        {complaint.userId?.email || complaint.email}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text)' }}>
                      {complaint.title}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--muted)' }}>
                      {complaint.category}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        backgroundColor: priorityColors[complaint.aiPriority] || '#a8a8a8',
                        color: '#000'
                      }}>
                        {complaint.aiPriority || 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
                      {complaint.aiDepartment || 'TBD'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        backgroundColor: statusColors[complaint.status] || '#a8a8a8',
                        color: '#000'
                      }}>
                        {(complaint.status || 'open').charAt(0).toUpperCase() + (complaint.status || 'open').slice(1)}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(complaint);
                          handleAnalyzeComplaint(complaint);
                        }}
                        style={{
                          padding: '0.45rem 0.75rem',
                          background: 'linear-gradient(135deg, #ffd43b 0%, #ff922b 100%)',
                          color: '#000',
                          border: 'none',
                          borderRadius: '0.35rem',
                          cursor: 'pointer',
                          fontSize: '0.78rem',
                          fontWeight: 700
                        }}
                      >
                        AI Analysis
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={closeModal}>
          <div style={{
            background: '#191B3F',
            borderRadius: '0.75rem',
            border: '1px solid var(--border)',
            maxWidth: '980px',
            width: '95%',
            maxHeight: '88vh',
            overflowY: 'auto',
            padding: '1.75rem'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ margin: 0, color: 'var(--text)' }}>{selected.title}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
            </div>

            <div className="admin-modal-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
              <div><span style={{ color: 'var(--muted)' }}>Filed By: </span>{selected.userId?.name || selected.name}</div>
              <div><span style={{ color: 'var(--muted)' }}>Email: </span>{selected.userId?.email || selected.email}</div>
              <div><span style={{ color: 'var(--muted)' }}>Category: </span>{selected.category}</div>
              <div><span style={{ color: 'var(--muted)' }}>Location: </span>{selected.location}</div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>DESCRIPTION</div>
              <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{selected.description}</p>
            </div>

            {selected.aiPriority && (
              <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.75rem', fontWeight: 600 }}>⚡ AI ANALYSIS & RECOMMENDATIONS</div>
                
                <div className="admin-modal-two-col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.9rem' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>PRIORITY</div>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.3rem 0.6rem',
                      borderRadius: '0.25rem',
                      fontWeight: 'bold',
                      backgroundColor: selected.aiPriority === 'Critical' ? '#ff6b6b' : selected.aiPriority === 'High' ? '#ff922b' : selected.aiPriority === 'Medium' ? '#ffd43b' : '#51cf66',
                      color: '#000',
                      fontSize: '0.75rem'
                    }}>
                      {selected.aiPriority}
                    </span>
                    {selected.aiDetails?.priority_reason && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.5rem' }}>{selected.aiDetails.priority_reason}</div>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>RECOMMENDED DEPARTMENT</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{selected.aiDepartment}</div>
                    {selected.aiDetails?.department_reasoning && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.5rem' }}>{selected.aiDetails.department_reasoning}</div>
                    )}
                  </div>
                </div>

                {selected.aiDetails?.estimated_resolution_time && (
                  <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--muted)' }}>⏱ Estimated Resolution: </span>{selected.aiDetails.estimated_resolution_time}
                  </div>
                )}

                {selected.aiSummary && (
                  <div style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                    <div style={{ color: 'var(--muted)', marginBottom: '0.25rem' }}>Summary:</div>
                    <p style={{ margin: 0 }}>{selected.aiSummary}</p>
                  </div>
                )}

                {selected.aiDetails?.action_items && selected.aiDetails.action_items.length > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>RECOMMENDED ACTIONS:</div>
                    <ul style={{ fontSize: '0.8rem', margin: 0, paddingLeft: '1.5rem' }}>
                      {selected.aiDetails.action_items.map((item, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem' }}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div style={{ background: 'linear-gradient(180deg, rgba(255, 193, 7, 0.12), rgba(255, 146, 43, 0.08))', border: '1px solid rgba(255, 193, 7, 0.28)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.75rem', fontWeight: 600 }}>
                {selected.aiPriority
                  ? 'Review or edit the AI reply before sending it to the user.'
                  : 'Generate the AI analysis first, then edit the reply before sending.'}
              </div>
              <div className="admin-modal-stack" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <button
                  onClick={() => handleAnalyzeComplaint(selected)}
                  disabled={analyzing}
                  style={{
                    padding: '0.6rem 1.2rem',
                    background: 'linear-gradient(135deg, #ffd43b 0%, #ff922b 100%)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: analyzing ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    opacity: analyzing ? 0.7 : 1
                  }}
                >
                  {analyzing && <span className="spinner" />}
                  {analyzing ? 'Analyzing...' : selected.aiPriority ? '🤖 Re-analyze' : '🤖 Analyze with AI'}
                </button>
              </div>

              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>AI Reply to Send</div>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={6}
                  placeholder="Generate the AI analysis first, then edit the reply here before sending it to the user."
                  style={{
                    width: '100%',
                    padding: '1rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border)',
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                    resize: 'vertical',
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                  <button
                    onClick={handleSaveAIReply}
                    disabled={savingReply || !replyText.trim()}
                    style={{
                      padding: '0.65rem 1.25rem',
                      background: 'linear-gradient(135deg, var(--accent) 0%, #8c82ff 100%)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '0.65rem',
                      cursor: savingReply || !replyText.trim() ? 'not-allowed' : 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      opacity: savingReply || !replyText.trim() ? 0.7 : 1
                    }}
                  >
                    {savingReply ? 'Sending...' : 'Send AI Reply'}
                  </button>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{
                  padding: '0.5rem',
                  borderRadius: '0.375rem',
                  border: '1px solid var(--border)',
                  background: '#191B3F',
                  color: 'var(--text)',
                  fontSize: '0.85rem'
                }}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <button 
                  onClick={handleStatusUpdate} 
                  disabled={updating}
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'var(--accent)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: updating ? 'not-allowed' : 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}
                >
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
                <button 
                  onClick={() => handleDelete(selected._id)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#ff6b6b',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
