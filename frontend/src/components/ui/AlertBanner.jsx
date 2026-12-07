function StatusIcon({ kind }) {
  if (kind === 'error') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v5M12 16h.01" />
      </svg>
    );
  }
  if (kind === 'success') {
    return (
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

export function AlertBanner({ type = 'info', message, onDismiss }) {
  if (!message) return null;
  const variant = type === 'error' ? 'alert--error' : type === 'success' ? 'alert--success' : 'alert--info';
  return (
    <div className={`alert ${variant}`} role={type === 'error' ? 'alert' : 'status'}>
      <StatusIcon kind={type} />
      <div style={{ flex: 1 }}>{message}</div>
      {onDismiss && (
        <button type="button" className="btn-ghost btn-compact" onClick={onDismiss} aria-label="Dismiss notification">
          Dismiss
        </button>
      )}
    </div>
  );
}
