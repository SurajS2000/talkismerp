import { EmployeePortal } from '../components/employee/EmployeePortal';

export function EmployeeProfilePage({ token, user, onUserUpdated, onAuthError, onNotify }) {
  return (
    <EmployeePortal
      token={token}
      user={user}
      onUserUpdated={onUserUpdated}
      onAuthError={onAuthError}
      onNotify={onNotify}
    />
  );
}
