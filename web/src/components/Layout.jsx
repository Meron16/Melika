import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ role, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const base = role === 'investor' ? '/investor' : role === 'mentor' ? '/mentor' : '/admin';
  const label = role === 'investor' ? 'Investor' : role === 'mentor' ? 'Mentor' : 'Admin';

  return (
    <div>
      <nav style={{ background: '#1a1a2e', color: '#eee', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to={base} style={{ color: '#eee', fontWeight: 600 }}>Code H.E.R – {label}</Link>
        <span style={{ marginLeft: 'auto' }}>{user?.name || user?.email}</span>
        <button type="button" onClick={handleLogout} style={{ padding: '0.35rem 0.75rem', cursor: 'pointer' }}>Log out</button>
      </nav>
      <main style={{ minHeight: '80vh' }}>{children}</main>
    </div>
  );
}
