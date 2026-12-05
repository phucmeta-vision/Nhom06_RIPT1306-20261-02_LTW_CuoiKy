import React from 'react';
import Button from './Button';

const Pagination = ({ page, totalPages, total, onPageChange }) => {
  if (totalPages <= 1 && total === 0) return null;

  return (
    <nav className="pagination" aria-label="Phân trang">
      <span className="pagination-info">
        Trang <strong>{page}</strong> / {totalPages} (Tổng {total} mục)
      </span>
      <div className="pagination-actions">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Trước
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
        </Button>
      </div>
    </nav>
  );
};

export default Pagination;
