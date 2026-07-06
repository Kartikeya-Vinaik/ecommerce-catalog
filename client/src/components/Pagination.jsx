import React from 'react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, hasPrevPage, hasNextPage, total } = pagination;

  return (
    <div className="pagination">
      <span className="pagination-summary">
        Page {page} of {totalPages} ({total} products)
      </span>
      <div className="pagination-buttons">
        <button disabled={!hasPrevPage} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <button disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
