export function PaginationBar({
  page,
  limit,
  totalItems,
  totalPages,
  pageNumbers,
  loading,
  onPageChange,
  onLimitChange,
}) {
  const rangeStart = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(totalItems, page * limit);

  return (
    <div className="pagination-bar">
      <div className="pagination-meta">
        <span>
          Showing <strong>{rangeStart}</strong>–<strong>{rangeEnd}</strong> of <strong>{totalItems}</strong>
        </span>
        <label htmlFor="rows-per-page" className="rows-select-label">
          <span>Rows</span>
          <select
            id="rows-per-page"
            className="rows-select"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </label>
      </div>

      <nav className="pagination-nav" aria-label="Employee directory pagination">
        <button
          type="button"
          className="btn-secondary btn-compact"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </button>

        <div className="page-numbers">
          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              className="btn-compact page-btn"
              aria-current={num === page ? 'page' : undefined}
              disabled={loading}
              onClick={() => onPageChange(num)}
            >
              {num}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-secondary btn-compact"
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
