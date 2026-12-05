import React from 'react';

const Alert = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  return (
    <div className={`alert alert--${type}`} role="alert">
      <span className="alert-text">{message}</span>
      {onClose ? (
        <button
          type="button"
          className="alert-close"
          onClick={onClose}
          aria-label="Đóng thông báo"
        >
          ×
        </button>
      ) : null}
    </div>
  );
};

export default Alert;
