import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Water Supply', 'Electricity', 'Roads', 'Garbage', 'Sanitation', 'Other'];

const priorityBadge = {
  Critical: 'badge-critical',
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low'
};

export default function RegisterComplaint() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', title: '',
    description: '', category: '', location: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [submittedId, setSubmittedId] = useState(null);

  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, name: user.name, email: user.email }));
    }
  }, [user]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleGetSuggestion = async () => {
    if (!form.title || !form.description || !form.category) {
      toast.error('Please fill in title, description, and category first');
      return;
    }

    setAnalyzing(true);
    try {
      const aiRes = await api.post('/ai/suggest', {
        title: form.title,
        description: form.description,
        category: form.category
      });
      setAiResult(aiRes.data.data);
      toast.success('🤖 AI suggestion generated!');
    } catch (err) {
      toast.error('Failed to get AI suggestion');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/complaints', form);
      const id = res.data.data._id;
      setSubmittedId(id);
      toast.success('✅ Complaint registered!');

      // Auto-trigger AI analysis if not already done
      if (!aiResult) {
        setAnalyzing(true);
        try {
          const aiRes = await api.post('/ai/analyze', {
            complaintId: id,
            title: form.title,
            description: form.description,
            category: form.category
          });
          setAiResult(aiRes.data.data);
          toast.success('🤖 AI analysis complete!');
        } catch {
          toast.error('AI analysis failed, but complaint was saved.');
        } finally {
          setAnalyzing(false);
        }
      } else {
        // If already suggested, just analyze now
        try {
          await api.post('/ai/analyze', {
            complaintId: id,
            title: form.title,
            description: form.description,
            category: form.category
          });
        } catch {
          // Silent fail for already-suggested analysis
        }
      }

      setForm({ name: '', email: '', title: '', description: '', category: '', location: '' });
      setAiResult(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Register Complaint</h1>
        <p className="page-subtitle">Submit a new civic complaint for review</p>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="Rahul Kumar" required readOnly />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="rahul@gmail.com" required readOnly />
            </div>
            <div className="form-group form-full">
              <label>Complaint Title *</label>
              <input name="title" value={form.title} onChange={handleChange}
                placeholder="Brief title of the complaint" required />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Location *</label>
              <input name="location" value={form.location} onChange={handleChange}
                placeholder="e.g. Ghaziabad" required />
            </div>
            <div className="form-group form-full">
              <label>Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="Describe the issue in detail..." required />
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleGetSuggestion}
              disabled={submitting || analyzing}
            >
              {analyzing ? <><span className="spinner" /> Analyzing...</> : '🤖 Get AI Suggestion'}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || analyzing}>
              {submitting ? <><span className="spinner" /> Submitting...</> : '→ Submit Complaint'}
            </button>
          </div>
        </form>

        {analyzing && (
          <div className="ai-panel">
            <div className="ai-label">⚡ AI ANALYSIS</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--muted)' }}>
              <div className="spinner" />
              Analyzing complaint with AI...
            </div>
          </div>
        )}

        {aiResult && (
          <div className="ai-panel">
            <div className="ai-label">⚡ AI ANALYSIS RESULT</div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>PRIORITY</div>
                <span className={`badge ${priorityBadge[aiResult.priority]}`}>{aiResult.priority}</span>
                {aiResult.priority_reason && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                    {aiResult.priority_reason}
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>RECOMMENDED DEPARTMENT</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{aiResult.department}</div>
                {aiResult.department_reasoning && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                    {aiResult.department_reasoning}
                  </div>
                )}
              </div>
            </div>

            {aiResult.estimated_resolution_time && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>ESTIMATED RESOLUTION TIME</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text)' }}>{aiResult.estimated_resolution_time}</div>
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 6 }}>SUMMARY</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{aiResult.summary}</p>
            </div>

            {aiResult.action_items && aiResult.action_items.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 6 }}>RECOMMENDED ACTIONS</div>
                <ul style={{ fontSize: '0.85rem', color: 'var(--text)', paddingLeft: 20 }}>
                  {aiResult.action_items.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: 4 }}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 8 }}>AUTO-RESPONSE TO CITIZEN</div>
              <p className="ai-response-text" style={{ fontSize: '0.85rem' }}>{aiResult.autoResponse}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
