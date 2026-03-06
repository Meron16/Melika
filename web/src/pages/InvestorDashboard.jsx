import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function InvestorDashboard() {
  const { getAuthHeader } = useAuth();
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [appStatus, setAppStatus] = useState('');
  const [notes, setNotes] = useState('');

  const fetchStartups = () => {
    fetch('/api/investors/startups', { headers: getAuthHeader() })
      .then((r) => r.json())
      .then(setStartups)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStartups();
  }, []);

  const submitApplication = async () => {
    if (!selected || !appStatus) return;
    const res = await fetch(`/api/investors/startups/${selected.id}/application`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status: appStatus, notes }),
    });
    if (res.ok) {
      setSelected(null);
      setAppStatus('');
      setNotes('');
      fetchStartups();
    }
  };

  if (loading) return <div className="container">Loading startups...</div>;

  return (
    <div className="container">
      <h2>Validated Startups</h2>
      <p style={{ color: '#666' }}>Startups that passed mentor validation and are ready for investment.</p>
      <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
        {startups.length === 0 ? (
          <p>No validated startups yet.</p>
        ) : (
          startups.map((s) => (
            <div
              key={s.id}
              style={{ background: '#fff', padding: '1rem', borderRadius: 8, border: '1px solid #eee' }}
            >
              <h3 style={{ marginTop: 0 }}>{s.title}</h3>
              <p style={{ color: '#666', margin: '0.5rem 0' }}>{s.category}</p>
              <p style={{ margin: 0 }}>{s.description?.slice(0, 200)}...</p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Owner: {s.owner?.name || s.owner?.email}</p>
              <button type="button" onClick={() => setSelected(s)} style={{ marginTop: '0.5rem', padding: '0.4rem 0.8rem' }}>
                View & respond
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
            <p>Category: {selected.category}</p>
            <p>Owner: {selected.owner?.name} – {selected.owner?.email}</p>
            <div style={{ marginTop: '1rem' }}>
              <label>Your response</label>
              <select value={appStatus} onChange={(e) => setAppStatus(e.target.value)} style={{ display: 'block', marginTop: '0.35rem', padding: '0.5rem' }}>
                <option value="">Select</option>
                <option value="viewed">Viewed</option>
                <option value="interested">Interested</option>
                <option value="declined">Declined</option>
              </select>
              <label style={{ display: 'block', marginTop: '0.5rem' }}>Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ width: '100%', padding: '0.5rem', marginTop: '0.35rem' }} />
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={submitApplication} disabled={!appStatus}>Save</button>
              <button type="button" onClick={() => { setSelected(null); setAppStatus(''); setNotes(''); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
