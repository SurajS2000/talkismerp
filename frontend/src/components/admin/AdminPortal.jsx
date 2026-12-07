import { useCallback, useEffect, useMemo, useState } from 'react';
import { employeesApi } from '../../api/client';
import { CreateEmployeeModal } from './CreateEmployeeModal';
import { DeleteEmployeeModal } from './DeleteEmployeeModal';
import { EmployeeTable } from './EmployeeTable';
import { PaginationBar } from './PaginationBar';

function emptyEmployeeForm() {
  return {
    fullName: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    phone: '',
  };
}

export function AdminPortal({ token, onAuthError, onNotify }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState(['All']);
  const [stats, setStats] = useState({ total: 0, active: 0, pending: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [editingRowId, setEditingRowId] = useState(null);
  const [inlineDraft, setInlineDraft] = useState(null);
  const [savingRowId, setSavingRowId] = useState(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(emptyEmployeeForm);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadEmployees = useCallback(
    async (overrides = {}) => {
      const targetPage = overrides.page ?? page;
      const targetLimit = overrides.limit ?? limit;
      const targetDept = overrides.department ?? selectedDept;
      const targetSearch = overrides.search !== undefined ? overrides.search : debouncedSearch;

      const params = new URLSearchParams({
        page: String(targetPage),
        limit: String(targetLimit),
      });
      if (targetDept && targetDept !== 'All') {
        params.set('department', targetDept);
      }
      if (targetSearch.trim()) {
        params.set('search', targetSearch.trim());
      }

      try {
        setLoading(true);
        const data = await employeesApi.list(token, params);
        const nextDepts = ['All', ...(data.departments || [])];
        setEmployees(data.employees);
        setDepartments(nextDepts);
        if (!nextDepts.includes(targetDept)) {
          setSelectedDept('All');
        }
        setStats(data.stats || { total: data.employees.length, active: 0, pending: 0 });
        if (data.pagination) {
          setPagination(data.pagination);
          if (data.pagination.page !== targetPage) {
            setPage(data.pagination.page);
          }
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          onAuthError(err.message);
          return;
        }
        onNotify('error', err.message);
      } finally {
        setLoading(false);
      }
    },
    [token, page, limit, selectedDept, debouncedSearch, onAuthError, onNotify]
  );

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const current = pagination.page || 1;
    const start = Math.max(1, current - 2);
    const end = Math.min(total, start + 4);
    const adjustedStart = Math.max(1, end - 4);
    const pages = [];
    for (let p = adjustedStart; p <= end; p += 1) {
      pages.push(p);
    }
    return pages;
  }, [pagination]);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      const result = await employeesApi.create(token, createForm);
      setIsCreateOpen(false);
      setSelectedDept('All');
      setPage(1);
      onNotify(
        'success',
        `Added ${result.employee.fullName} (${result.employee.email}). They can now sign in and create their password.`
      );
      await loadEmployees({ page: 1, department: 'All' });
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError(err.message);
        return;
      }
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  }

  function startInlineEdit(emp) {
    setEditingRowId(emp.id);
    setInlineDraft({
      fullName: emp.fullName,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      phone: emp.phone,
    });
  }

  function cancelInlineEdit() {
    setEditingRowId(null);
    setInlineDraft(null);
  }

  async function saveInlineEdit(empId) {
    if (!inlineDraft) return;
    setSavingRowId(empId);
    try {
      const result = await employeesApi.update(token, empId, inlineDraft);
      cancelInlineEdit();
      onNotify('success', `Saved changes for ${result.employee.fullName}.`);
      await loadEmployees();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError(err.message);
        return;
      }
      onNotify('error', err.message);
    } finally {
      setSavingRowId(null);
    }
  }

  async function confirmDeleteEmployee() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await employeesApi.remove(token, deleteTarget.id);
      const removedName = deleteTarget.fullName;
      if (editingRowId === deleteTarget.id) cancelInlineEdit();
      setDeleteTarget(null);
      onNotify('success', `Removed ${removedName} from the directory.`);
      await loadEmployees();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError(err.message);
        return;
      }
      onNotify('error', err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main id="main-content" className="workspace-main">
      <div className="workspace-header">
        <div>
          <div className="workspace-eyebrow">Admin Workspace</div>
          <h1 id="admin-heading" tabIndex={-1}>
            Employee Directory
          </h1>
          <div className="stat-strip" aria-label="Directory summary">
            <span>
              <strong>{stats.total}</strong> total
            </span>
            <span className="stat-sep" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>{stats.active}</strong> active
            </span>
            <span className="stat-sep" aria-hidden="true">
              ·
            </span>
            <span>
              <strong>{stats.pending}</strong> pending setup
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setCreateForm(emptyEmployeeForm());
            setCreateError('');
            setIsCreateOpen(true);
          }}
        >
          + New employee
        </button>
      </div>

      <section className="panel" aria-labelledby="directory-heading">
        <h2 id="directory-heading" className="visually-hidden">
          Editable Employee List
        </h2>

        <div className="directory-bar">
          <div className="dept-tabs" role="group" aria-label="Filter by department">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                className="dept-tab"
                aria-pressed={selectedDept === dept}
                onClick={() => {
                  setSelectedDept(dept);
                  setPage(1);
                }}
              >
                {dept}
              </button>
            ))}
          </div>

          <search className="search-form">
            <form
              className="search-form"
              onSubmit={(e) => {
                e.preventDefault();
                setDebouncedSearch(search);
                setPage(1);
                loadEmployees({ search, page: 1 });
              }}
            >
              <label htmlFor="employee-search" className="visually-hidden">
                Search employees
              </label>
              <div className="search-input-wrap">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  id="employee-search"
                  name="search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, phone..."
                  spellCheck={false}
                  enterKeyHint="search"
                />
              </div>
              {(search || selectedDept !== 'All') && (
                <button
                  type="button"
                  className="btn-ghost btn-compact"
                  onClick={() => {
                    setSearch('');
                    setDebouncedSearch('');
                    setSelectedDept('All');
                    setPage(1);
                  }}
                >
                  Reset
                </button>
              )}
            </form>
          </search>
        </div>

        <EmployeeTable
          employees={employees}
          loading={loading}
          totalEmployees={stats.total}
          editingRowId={editingRowId}
          inlineDraft={inlineDraft}
          savingRowId={savingRowId}
          onStartEdit={startInlineEdit}
          onDraftChange={(key, value) => setInlineDraft((prev) => ({ ...prev, [key]: value }))}
          onSaveEdit={saveInlineEdit}
          onCancelEdit={cancelInlineEdit}
          onDeleteRequest={setDeleteTarget}
        />

        <PaginationBar
          page={pagination.page}
          limit={limit}
          totalItems={pagination.totalItems}
          totalPages={pagination.totalPages}
          pageNumbers={pageNumbers}
          loading={loading}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </section>

      <CreateEmployeeModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        form={createForm}
        onFieldChange={(key, value) => setCreateForm((prev) => ({ ...prev, [key]: value }))}
        onSubmit={handleCreateSubmit}
        error={createError}
        creating={creating}
      />

      <DeleteEmployeeModal
        employee={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteEmployee}
        deleting={deleting}
      />
    </main>
  );
}
