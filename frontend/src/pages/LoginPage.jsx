import { Navigate, useLocation } from 'react-router-dom';
import { AuthView } from '../components/auth/AuthView';

export function LoginPage({ user, initializing, onAuthenticated }) {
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

  if (user) {
    const defaultTarget = user.role === 'admin' ? '/admin' : '/profile';
    const fromPath = location.state?.from?.pathname;
    const safeTarget =
      fromPath &&
      fromPath !== '/login' &&
      (user.role === 'admin' || !fromPath.startsWith('/admin'))
        ? fromPath
        : defaultTarget;
    return <Navigate to={safeTarget} replace />;
  }

  return <AuthView onAuthenticated={onAuthenticated} />;
}
