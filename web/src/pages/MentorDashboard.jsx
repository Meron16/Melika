import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function MentorDashboard() {
  const { getAuthHeader } = useAuth();
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('approved');
  const [feedbackText, setFeedbackText] = useState('');
  const [score, setScore] = useState(5);

  const fetchStartups = () => {
    fetch('/api/mentors/startups', { headers: getAuthHeader() })
      .then((r) => r.json())
      .then(setStartups)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStartups();
  }, []);

  const submitReview = async () => {
    if (!selected) return;
    const res = await fetch(`/api/mentors/startups/${selected.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status, feedbackText, score }),
    });
    if (res.ok) {
      setSelected(null);
      setFeedbackText('');
      setScore(5);
      fetchStartups();
    }
  };

  if (loading) return <div className="container">Loading startups to review...</div>;

  return (
    <div className="container">
      <h2>Startups to review</h2>
      <p style={{ color: '#666' }}>Validate startups before they reach investors.</p>
      <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
        {startups.length === 0 ? (
          <p>No startups in validation queue.</p>
        ) : (
          startups.map((s) => (
            <div
              key={s.id}
              style={{ background: '#fff', padding: '1rem', borderRadius: 8, border: '1px solid #eee' }}
            >
              <h3 style={{ marginTop: 0 }}>{s.title}</h3>
              <p style={{ color: '#666' }}>{s.category}</p>
              <p>{s.description?.slice(0, 200)}...</p>
              <p style={{ fontSize: '0.9rem' }}>Owner: {s.owner?.name || s.owner?.email}</p>
              <button type="button" onClick={() => setSelected(s)} style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem' }}>
                Review
              </button>
            </div>
          ))
        )}
      </div>

      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: 8, maxWidth: 500, width: '90%' }}>
            <h3>{selected.title}</h3>
            <p>{selected.description}</p>
            <div style={{ marginTop: '1rem' }}>
              <label>Decision</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ display: 'block', marginTop: '0.35rem', padding: '0.5rem' }}>
                <option value="approved">Approved</option>
                <option value="changes_requested">Changes requested</option>
              </select>
              <label style={{ display: 'block', marginTop: '0.5rem' }}>Score (1–5)</label>
              <input type="number" min={1} max={5} value={score} onChange={(e) => setScore(Number(e.target.value))} style={{ padding: '0.5rem' }} />
              <label style={{ display: 'block', marginTop: '0.5rem' }}>Feedback</label>
              <textarea value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} rows={3} style={{ width: '100%', padding: '0.5rem', marginTop: '0.35rem' }} />
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={submitReview}>Submit review</button>
              <button type="button" onClick={() => { setSelected(null); setFeedbackText(''); setStatus('approved'); setScore(5); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
