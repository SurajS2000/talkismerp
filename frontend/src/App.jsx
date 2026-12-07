import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { TOKEN_STORAGE_KEY, authApi } from './api/client';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AlertBanner } from './components/ui/AlertBanner';
import { Navbar } from './components/ui/Navbar';
import { AddEmployeePage } from './pages/AddEmployeePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { EmployeeProfilePage } from './pages/EmployeeProfilePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';

const ROUTE_TITLES = {
  '/login': 'Sign In | Talkism ERP',
  '/admin': 'Employee Directory | Talkism ERP',
  '/admin/employees/new': 'Create Employee | Talkism ERP',
  '/profile': 'My Profile | Talkism ERP',
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [notification, setNotification] = useState(null);

  const notify = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const logout = useCallback(
    (message = '') => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken('');
      setUser(null);
      setNotification(message ? { type: 'error', message } : null);
      navigate('/login', { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    if (!token || user) {
      setInitializing(false);
      return;
    }

    let cancelled = false;
    authApi
      .me(token)
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch((err) => {
        if (!cancelled) logout(err.message);
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, user, logout]);

  useEffect(() => {
    document.title = ROUTE_TITLES[location.pathname] || 'Talkism ERP';
  }, [location.pathname]);

  function handleAuthenticated(newToken, authenticatedUser) {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setNotification(null);
    navigate(authenticatedUser.role === 'admin' ? '/admin' : '/profile', { replace: true });
  }

  const defaultHome = !user ? '/login' : user.role === 'admin' ? '/admin' : '/profile';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Navbar user={user} onLogout={() => logout()} />

      {notification && user && (
        <div className="workspace-main" style={{ paddingBlockEnd: 0, flex: 0 }}>
          <AlertBanner
            type={notification.type}
            message={notification.message}
            onDismiss={() => setNotification(null)}
          />
        </div>
      )}

      {notification && !user && (
        <div
          style={{
            position: 'fixed',
            insetBlockStart: '1rem',
            insetInlineEnd: '1rem',
            zIndex: 50,
            maxInlineSize: '26rem',
          }}
        >
          <AlertBanner
            type={notification.type}
            message={notification.message}
            onDismiss={() => setNotification(null)}
          />
        </div>
      )}

      <Routes>
        <Route path="/" element={<Navigate to={defaultHome} replace />} />
        <Route
          path="/login"
          element={
            <LoginPage
              user={user}
              initializing={initializing}
              onAuthenticated={handleAuthenticated}
            />
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute user={user} initializing={initializing} allowedRoles={['admin']}>
              <AdminDashboardPage token={token} onAuthError={logout} onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/employees/new"
          element={
            <ProtectedRoute user={user} initializing={initializing} allowedRoles={['admin']}>
              <AddEmployeePage token={token} onAuthError={logout} onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user} initializing={initializing} allowedRoles={['admin', 'employee']}>
              <EmployeeProfilePage
                token={token}
                user={user}
                onUserUpdated={setUser}
                onAuthError={logout}
                onNotify={notify}
              />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage user={user} />} />
      </Routes>
    </div>
  );
}
