import { AlertBanner } from '../ui/AlertBanner';
import { NativeModal } from '../ui/NativeModal';

export function CreateEmployeeModal({ isOpen, onClose, form, onFieldChange, onSubmit, error, creating }) {
  return (
    <NativeModal isOpen={isOpen} onClose={onClose} title="Create employee">
      <AlertBanner
        type="info"
        message="No password is required here. The employee sets their own password the first time they log in with this email."
      />
      <AlertBanner type="error" message={error} />
      <form className="form-stack" onSubmit={onSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="create-fullName">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="create-fullName"
              name="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => onFieldChange('fullName', e.target.value)}
              autoComplete="name"
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="create-email">
              Work email <span aria-hidden="true">*</span>
            </label>
            <input
              id="create-email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => onFieldChange('email', e.target.value)}
              autoComplete="email"
              spellCheck={false}
              autoCapitalize="none"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="create-department">Department</label>
            <input
              id="create-department"
              name="department"
              type="text"
              value={form.department}
              onChange={(e) => onFieldChange('department', e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="create-designation">Designation</label>
            <input
              id="create-designation"
              name="designation"
              type="text"
              value={form.designation}
              onChange={(e) => onFieldChange('designation', e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="create-phone">Phone number</label>
            <input
              id="create-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => onFieldChange('phone', e.target.value)}
              autoComplete="tel"
            />
          </div>
        </div>

        <div className="button-row button-row--end" style={{ marginBlockStart: '0.5rem' }}>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={creating}>
            {creating ? 'Creating...' : 'Create employee'}
          </button>
        </div>
      </form>
    </NativeModal>
  );
}
