import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { getAuthHeader } = useAuth();
  const [users, setUsers] = useState([]);
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('users');

  useEffect(() => {
    const h = getAuthHeader();
    Promise.all([
      fetch('/api/users', { headers: h }).then((r) => r.json()),
      fetch('/api/startups', { headers: h }).then((r) => r.json()),
    ])
      .then(([u, s]) => {
        setUsers(u);
        setStartups(s);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h2>Admin</h2>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <button
          type="button"
          onClick={() => setTab('users')}
          style={{ padding: '0.5rem 1rem', fontWeight: tab === 'users' ? 600 : 400 }}
        >
          Users
        </button>
        <button
          type="button"
          onClick={() => setTab('startups')}
          style={{ padding: '0.5rem 1rem', fontWeight: tab === 'startups' ? 600 : 400 }}
        >
          Startups
        </button>
      </div>

      {tab === 'users' && (
        <div style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', border: '1px solid #eee' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Role</th>
                <th style={{ textAlign: 'left', padding: '0.75rem' }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: '0.75rem' }}>{u.email}</td>
                  <td style={{ padding: '0.75rem' }}>{u.name || '–'}</td>
                  <td style={{ padding: '0.75rem' }}>{u.role}</td>
                  <td style={{ padding: '0.75rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'startups' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {startups.length === 0 ? (
            <p>No startups.</p>
          ) : (
            startups.map((s) => (
              <div key={s.id} style={{ background: '#fff', padding: '1rem', borderRadius: 8, border: '1px solid #eee' }}>
                <h4 style={{ margin: 0 }}>{s.title}</h4>
                <p style={{ margin: '0.35rem 0', color: '#666' }}>{s.category} · {s.stage} · {s.status}</p>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>Owner: {s.owner?.name || s.owner?.email}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
