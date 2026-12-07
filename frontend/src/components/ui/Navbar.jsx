export function Navbar({ user, onLogout }) {
  if (!user) return null;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            TE
          </div>
          <div className="brand-wordmark">
            <span className="brand-title">Talkism</span>
            <span className="brand-tag">/ workforce</span>
          </div>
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
