import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employeesApi } from '../api/client';
import { AlertBanner } from '../components/ui/AlertBanner';

export function AddEmployeePage({ token, onAuthError, onNotify }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleFieldChange(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await employeesApi.create(token, form);
      onNotify(
        'success',
        `Added ${result.employee.fullName} (${result.employee.email}). They can now sign in and create their password.`
      );
      navigate('/admin');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError(err.message);
        return;
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" className="workspace-main" style={{ maxInlineSize: '54rem' }}>
      <div className="workspace-header">
        <div>
          <div className="workspace-eyebrow">Admin Workspace · Onboarding</div>
          <h1 id="add-employee-heading" tabIndex={-1}>
            Create Employee
          </h1>
          <p className="workspace-meta">
            Register an employee by email ID. They will set their own password on first login.
          </p>
        </div>

        <Link to="/admin" className="btn-secondary link-btn">
          Back to directory
        </Link>
      </div>

      <section className="panel panel-pad" aria-labelledby="add-employee-heading">
        <AlertBanner
          type="info"
          message="No password is required here. Once created, the employee can enter this email on the sign-in page to activate their account."
        />
        <AlertBanner type="error" message={error} />

        <form className="form-stack" onSubmit={handleSubmit} aria-labelledby="add-employee-heading">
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
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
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
                onChange={(e) => handleFieldChange('email', e.target.value)}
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
                onChange={(e) => handleFieldChange('department', e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="create-designation">Designation</label>
              <input
                id="create-designation"
                name="designation"
                type="text"
                value={form.designation}
                onChange={(e) => handleFieldChange('designation', e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="create-phone">Phone number</label>
              <input
                id="create-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="button-row button-row--end" style={{ marginBlockStart: '0.5rem' }}>
            <Link to="/admin" className="btn-secondary link-btn">
              Cancel
            </Link>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create employee'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
