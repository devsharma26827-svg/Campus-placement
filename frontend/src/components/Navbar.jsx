import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  useLocation(); // Force re-render on route changes

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    navigate('/');
  };

  return (
    <nav className="navbar">
      {/* Brand — clicking goes to the correct home page */}
      <Link
        to={
          role === 'student' ? '/student/home'
          : role === 'recruiter' ? '/recruiter/home'
          : '/'
        }
        className="nav-brand"
      >
        ✨ AI Campus Portal
      </Link>

      <div className="nav-links">
        {token && (
          <>
            {/* ── Student Nav ── */}
            {role === 'student' && (
              <>
                <Link to="/student/home" className="nav-link">🏠 Home</Link>
                <Link to="/jobs" className="nav-link">💼 Jobs</Link>
                <Link to="/student/profile" className="nav-link">👤 Profile</Link>
              </>
            )}

            {/* ── Recruiter Nav ── */}
            {role === 'recruiter' && (
              <>
                <Link to="/recruiter/home" className="nav-link">🏠 Home</Link>
                <Link to="/recruiter/dashboard" className="nav-link">💼 Manage Jobs</Link>
                <Link to="/recruiter/profile" className="nav-link">👤 Profile</Link>
              </>
            )}

            <button
              onClick={handleLogout}
              className="btn btn-outline"
              style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
