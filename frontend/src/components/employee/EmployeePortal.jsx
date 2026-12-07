import { useEffect, useState } from 'react';
import { authApi } from '../../api/client';
import { AccountStatus } from '../ui/AccountStatus';
import { AvatarBadge } from '../ui/AvatarBadge';

export function EmployeePortal({ token, user, onUserUpdated, onAuthError, onNotify }) {
  const [form, setForm] = useState({
    fullName: user.fullName || '',
    department: user.department || '',
    designation: user.designation || '',
    phone: user.phone || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      fullName: user.fullName || '',
      department: user.department || '',
      designation: user.designation || '',
      phone: user.phone || '',
    });
  }, [user]);

  const isDirty =
    form.fullName !== (user.fullName || '') ||
    form.department !== (user.department || '') ||
    form.designation !== (user.designation || '') ||
    form.phone !== (user.phone || '');

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await authApi.updateProfile(token, form);
      onUserUpdated(result.user);
      onNotify('success', 'Your profile details have been saved.');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError(err.message);
        return;
      }
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main id="main-content" className="workspace-main">
      <div className="workspace-header">
        <div>
          <div className="workspace-eyebrow">Employee Self-Service</div>
          <h1 id="employee-heading" tabIndex={-1}>
            {user.fullName}
          </h1>
          <p className="workspace-meta">
            <span>{user.designation || 'Employee'}</span>
            <span className="stat-sep" aria-hidden="true">
              ·
            </span>
            <span>{user.department || 'General'}</span>
          </p>
        </div>
      </div>

      <div className="profile-layout">
        <aside className="panel identity-card" aria-label="Account summary">
          <div className="identity-top">
            <AvatarBadge name={user.fullName} large />
            <div>
              <div className="identity-name">{user.fullName}</div>
              <div className="identity-role">{user.designation || 'Employee'}</div>
            </div>
          </div>

          <AccountStatus isPasswordSet={user.isPasswordSet} />

          <dl className="identity-facts">
            <div className="identity-fact">
              <dt>Login Email (Admin Assigned)</dt>
              <dd className="mono" style={{ fontSize: '0.82rem' }}>
                {user.email}
              </dd>
            </div>
            <div className="identity-fact">
              <dt>Department</dt>
              <dd>{user.department || 'General'}</dd>
            </div>
            <div className="identity-fact">
              <dt>Phone</dt>
              <dd className="mono" style={{ fontSize: '0.84rem' }}>
                {user.phone || 'Not provided'}
              </dd>
            </div>
          </dl>
        </aside>

        <section className="panel panel-pad" aria-labelledby="profile-form-title">
          <div style={{ marginBlockEnd: '1.25rem' }}>
            <h2 id="profile-form-title" style={{ fontSize: '1.125rem', marginBlockEnd: '0.25rem' }}>
              Edit Profile Details
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Update your name, department, designation, or contact number below.
            </p>
          </div>

          <form className="form-stack" onSubmit={handleSave} aria-labelledby="profile-form-title">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="emp-email">Work email</label>
                <input id="emp-email" type="email" value={user.email} readOnly />
              </div>

              <div className="field">
                <label htmlFor="emp-name">
                  Full name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="emp-name"
                  name="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="emp-department">Department</label>
                <input
                  id="emp-department"
                  name="department"
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                />
              </div>

              <div className="field">
                <label htmlFor="emp-designation">Designation</label>
                <input
                  id="emp-designation"
                  name="designation"
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm((prev) => ({ ...prev, designation: e.target.value }))}
                />
              </div>

              <div className="field">
                <label htmlFor="emp-phone">Phone number</label>
                <input
                  id="emp-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  autoComplete="tel"
                />
              </div>
            </div>

            <div className="button-row button-row--end" style={{ marginBlockStart: '0.5rem' }}>
              {isDirty && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    setForm({
                      fullName: user.fullName || '',
                      department: user.department || '',
                      designation: user.designation || '',
                      phone: user.phone || '',
                    })
                  }
                >
                  Discard
                </button>
              )}
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
