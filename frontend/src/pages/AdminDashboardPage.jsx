import { AdminPortal } from '../components/admin/AdminPortal';

export function AdminDashboardPage({ token, onAuthError, onNotify }) {
  return <AdminPortal token={token} onAuthError={onAuthError} onNotify={onNotify} />;
}
