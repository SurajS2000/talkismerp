export function AccountStatus({ isPasswordSet }) {
  return (
    <span className={`status-indicator ${isPasswordSet ? 'status-indicator--active' : 'status-indicator--pending'}`}>
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
        {isPasswordSet ? (
          <circle cx="6" cy="6" r="4.5" fill="currentColor" />
        ) : (
          <rect x="2" y="2" width="8" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        )}
      </svg>
      <span>{isPasswordSet ? 'Active' : 'Pending first login'}</span>
    </span>
  );
}
