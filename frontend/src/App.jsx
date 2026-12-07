import { useCallback, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY, authApi } from './api/client';
import { AdminPortal } from './components/admin/AdminPortal';
import { AuthView } from './components/auth/AuthView';
import { EmployeePortal } from './components/employee/EmployeePortal';
import { AlertBanner } from './components/ui/AlertBanner';
import { Navbar } from './components/ui/Navbar';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [notification, setNotification] = useState(null);

  const notify = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const logout = useCallback((message = '') => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setUser(null);
    setNotification(message ? { type: 'error', message } : null);
  }, []);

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
    if (!user) {
      document.title = 'Sign In | Talkism ERP';
    } else if (user.role === 'admin') {
      document.title = 'Employee Directory | Talkism ERP';
    } else {
      document.title = 'My Profile | Talkism ERP';
    }
  }, [user]);

  function handleAuthenticated(newToken, authenticatedUser) {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setUser(authenticatedUser);
    setNotification(null);
  }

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

      {initializing ? (
        <main id="main-content" className="auth-panel" style={{ flex: 1 }}>
          <div className="panel panel-pad" role="status">
            Restoring your session...
          </div>
        </main>
      ) : !user ? (
        <>
          {notification && (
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
          <AuthView onAuthenticated={handleAuthenticated} />
        </>
      ) : user.role === 'admin' ? (
        <AdminPortal token={token} onAuthError={logout} onNotify={notify} />
      ) : (
        <EmployeePortal
          token={token}
          user={user}
          onUserUpdated={setUser}
          onAuthError={logout}
          onNotify={notify}
        />
      )}
    </div>
  );
}
