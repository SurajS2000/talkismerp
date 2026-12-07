import { useEffect, useId, useRef } from 'react';

export function NativeModal({ isOpen, onClose, title, narrow = false, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      if (isOpen) onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [isOpen, onClose]);

  return (
    <dialog ref={dialogRef} className={narrow ? 'dialog--narrow' : undefined} aria-labelledby={titleId}>
      <div className="dialog-inner">
        <div className="dialog-header">
          <h1 id={titleId}>{title}</h1>
          <button type="button" className="btn-ghost btn-compact" onClick={onClose} aria-label="Close dialog">
            Close
          </button>
        </div>
        {isOpen ? children : null}
      </div>
    </dialog>
  );
}
