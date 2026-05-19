import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-inner">
          <NavLink to="/" className="nav-brand">
            <span className="brand-panini">PANINI</span>
            <span className="brand-wc">FIFA World Cup 26</span>
          </NavLink>
          <div className="nav-links">
            <NavLink to="/" end className="nav-link">Dashboard</NavLink>
            <NavLink to="/collection" className="nav-link">Collection</NavLink>
            <NavLink to="/compare" className="nav-link">Compare</NavLink>
          </div>
          <div className="nav-user">
            <span className="nav-user-name">{user?.displayName || user?.email}</span>
            <button onClick={handleSignOut} className="btn btn-sm btn-outline">
              Sign Out
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
