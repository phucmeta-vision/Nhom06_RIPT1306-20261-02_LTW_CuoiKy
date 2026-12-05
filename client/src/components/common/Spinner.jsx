import React from 'react';

const Spinner = ({ label = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="spinner-wrapper" role="status" aria-live="polite">
      <div className="spinner" />
      {label ? <span className="spinner-label">{label}</span> : null}
    </div>
  );
};

export default Spinner;
