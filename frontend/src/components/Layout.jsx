import { NavLink, useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const userNavItems = [
  { to: '/', icon: '⊞', label: 'Dashboard' },
  { to: '/register', icon: '＋', label: 'Register Complaint' },
  { to: '/complaints', icon: '☰', label: 'All Complaints' },
  { to: '/search', icon: '⌕', label: 'Search by Location' },
];

const adminNavItems = [
  { to: '/admin', icon: '⊞', label: 'Admin Panel' },
  { to: '/', icon: '⊞', label: 'Dashboard' },
  { to: '/complaints', icon: '☰', label: 'All Complaints' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.role === 'admin' ? adminNavItems : userNavItems;

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">Civic<span>AI</span></div>
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span>{icon}</span> {label}
          </NavLink>
        ))}

        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          {user ? (
            <>
              <div style={{ padding: '8px 14px', fontSize: '0.8rem', color: 'var(--muted)' }}>
                <div style={{ color: 'var(--text)', fontWeight: 600 }}>{user.name}</div>
                <div>{user.role === 'admin' ? '👑 Admin' : '👤 User'}</div>
              </div>
              <button className="nav-link" onClick={handleLogout}>
                <span>⎋</span> Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span>→</span> Login
            </NavLink>
          )}
        </div>
      </aside>
      <main className={`main-content ${location.pathname.startsWith('/admin') ? 'admin-shell' : ''}`}>{children}</main>
    </div>
  );
}
