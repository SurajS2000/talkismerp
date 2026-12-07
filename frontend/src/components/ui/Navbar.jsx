import { Link, NavLink } from 'react-router-dom';

export function Navbar({ user, onLogout }) {
  if (!user) return null;

  const homePath = user.role === 'admin' ? '/admin' : '/profile';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <Link to={homePath} className="brand">
            <div className="brand-mark" aria-hidden="true">
              TE
            </div>
            <div className="brand-wordmark">
              <span className="brand-title">Talkism</span>
              <span className="brand-tag">/ workforce</span>
            </div>
          </Link>

          <nav className="topbar-nav" aria-label="Primary">
            {user.role === 'admin' ? (
              <>
                <NavLink to="/admin" end className="nav-link">
                  Directory
                </NavLink>
                <NavLink to="/admin/employees/new" className="nav-link">
                  Add Employee
                </NavLink>
                <NavLink to="/profile" className="nav-link">
                  My Profile
                </NavLink>
              </>
            ) : (
              <NavLink to="/profile" className="nav-link">
                My Profile
              </NavLink>
            )}
          </nav>
        </div>

        <div className="topbar-user">
          <div className="session-chip">
            <span>{user.fullName}</span>
            <span className="session-role">{user.role}</span>
          </div>
          <button type="button" className="btn-secondary btn-compact" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
