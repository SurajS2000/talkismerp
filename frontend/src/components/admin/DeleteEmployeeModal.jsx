import { NativeModal } from '../ui/NativeModal';

export function DeleteEmployeeModal({ employee, onClose, onConfirm, deleting }) {
  return (
    <NativeModal isOpen={Boolean(employee)} onClose={onClose} title="Remove employee?" narrow>
      <p>
        Permanently remove <strong>{employee?.fullName}</strong> (<code>{employee?.email}</code>) from the directory?
      </p>
      <div className="button-row button-row--end">
        <button type="button" className="btn-secondary" autoFocus onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-danger" disabled={deleting} onClick={onConfirm}>
          {deleting ? 'Removing...' : 'Remove'}
        </button>
      </div>
    </NativeModal>
  );
}
