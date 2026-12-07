import { AccountStatus } from '../ui/AccountStatus';
import { AvatarBadge } from '../ui/AvatarBadge';

export function EmployeeTable({
  employees,
  loading,
  totalEmployees,
  editingRowId,
  inlineDraft,
  savingRowId,
  onStartEdit,
  onDraftChange,
  onSaveEdit,
  onCancelEdit,
  onDeleteRequest,
}) {
  function handleKeyDown(e, empId) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancelEdit();
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSaveEdit(empId);
    }
  }

  return (
    <div tabIndex={0} role="region" aria-labelledby="employee-table-caption" className="table-wrapper">
      <table className="erp-table">
        <caption id="employee-table-caption" className="visually-hidden">
          Registered employees — select Edit on a row to update details inline
        </caption>
        <thead>
          <tr>
            <th scope="col">Employee</th>
            <th scope="col">Email</th>
            <th scope="col">Department</th>
            <th scope="col">Designation</th>
            <th scope="col">Phone</th>
            <th scope="col">Account</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7} className="empty-state">
                Loading employee directory...
              </td>
            </tr>
          ) : employees.length === 0 ? (
            <tr>
              <td colSpan={7} className="empty-state">
                {totalEmployees === 0
                  ? 'No employees yet. Click + New employee to register your first team member.'
                  : 'No employees match your current filter.'}
              </td>
            </tr>
          ) : (
            employees.map((emp) => {
              const isEditing = editingRowId === emp.id && inlineDraft;
              const isSaving = savingRowId === emp.id;

              return (
                <tr key={emp.id} className={isEditing ? 'is-editing' : undefined}>
                  <th scope="row">
                    {isEditing ? (
                      <>
                        <label htmlFor={`edit-name-${emp.id}`} className="visually-hidden">
                          Full name for {emp.fullName}
                        </label>
                        <input
                          id={`edit-name-${emp.id}`}
                          className="inline-input"
                          type="text"
                          value={inlineDraft.fullName}
                          onKeyDown={(e) => handleKeyDown(e, emp.id)}
                          onChange={(e) => onDraftChange('fullName', e.target.value)}
                          required
                        />
                      </>
                    ) : (
                      <div className="person-cell">
                        <AvatarBadge name={emp.fullName} />
                        <span>{emp.fullName}</span>
                      </div>
                    )}
                  </th>

                  <td>
                    {isEditing ? (
                      <>
                        <label htmlFor={`edit-email-${emp.id}`} className="visually-hidden">
                          Email for {emp.fullName}
                        </label>
                        <input
                          id={`edit-email-${emp.id}`}
                          className="inline-input"
                          type="email"
                          value={inlineDraft.email}
                          onKeyDown={(e) => handleKeyDown(e, emp.id)}
                          onChange={(e) => onDraftChange('email', e.target.value)}
                          spellCheck={false}
                          required
                        />
                      </>
                    ) : (
                      <div className="cell-truncate mono" style={{ fontSize: '0.82rem' }} title={emp.email}>
                        {emp.email}
                      </div>
                    )}
                  </td>

                  <td>
                    {isEditing ? (
                      <>
                        <label htmlFor={`edit-dept-${emp.id}`} className="visually-hidden">
                          Department for {emp.fullName}
                        </label>
                        <input
                          id={`edit-dept-${emp.id}`}
                          className="inline-input"
                          type="text"
                          value={inlineDraft.department}
                          onKeyDown={(e) => handleKeyDown(e, emp.id)}
                          onChange={(e) => onDraftChange('department', e.target.value)}
                        />
                      </>
                    ) : (
                      <span className="dept-pill">{emp.department || 'General'}</span>
                    )}
                  </td>

                  <td>
                    {isEditing ? (
                      <>
                        <label htmlFor={`edit-desig-${emp.id}`} className="visually-hidden">
                          Designation for {emp.fullName}
                        </label>
                        <input
                          id={`edit-desig-${emp.id}`}
                          className="inline-input"
                          type="text"
                          value={inlineDraft.designation}
                          onKeyDown={(e) => handleKeyDown(e, emp.id)}
                          onChange={(e) => onDraftChange('designation', e.target.value)}
                        />
                      </>
                    ) : (
                      emp.designation || '—'
                    )}
                  </td>

                  <td>
                    {isEditing ? (
                      <>
                        <label htmlFor={`edit-phone-${emp.id}`} className="visually-hidden">
                          Phone for {emp.fullName}
                        </label>
                        <input
                          id={`edit-phone-${emp.id}`}
                          className="inline-input"
                          type="tel"
                          value={inlineDraft.phone}
                          onKeyDown={(e) => handleKeyDown(e, emp.id)}
                          onChange={(e) => onDraftChange('phone', e.target.value)}
                        />
                      </>
                    ) : (
                      <span className="phone-cell">{emp.phone || '—'}</span>
                    )}
                  </td>

                  <td>
                    <AccountStatus isPasswordSet={emp.isPasswordSet} />
                  </td>

                  <td>
                    <div className="row-actions">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            className="btn-primary btn-compact"
                            disabled={isSaving}
                            onClick={() => onSaveEdit(emp.id)}
                          >
                            {isSaving ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-compact"
                            disabled={isSaving}
                            onClick={onCancelEdit}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn-ghost btn-compact"
                            aria-label={`Edit ${emp.fullName}`}
                            onClick={() => onStartEdit(emp)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-danger-ghost btn-compact"
                            aria-label={`Delete ${emp.fullName}`}
                            onClick={() => onDeleteRequest(emp)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
