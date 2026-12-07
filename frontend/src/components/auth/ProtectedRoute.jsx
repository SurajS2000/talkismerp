import { Navigate, useLocation } from 'react-router-dom';

export function ProtectedRoute({ user, initializing, allowedRoles, children }) {
  const location = useLocation();

  if (initializing) {
    return (
      <main id="main-content" className="auth-panel" style={{ flex: 1 }}>
        <div className="panel panel-pad" role="status">
          Restoring your session...
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/profile'} replace />;
  }

  return children;
}
