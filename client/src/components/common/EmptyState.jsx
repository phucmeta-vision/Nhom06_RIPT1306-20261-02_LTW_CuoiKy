import React from 'react';

const EmptyState = ({ title = 'Không có dữ liệu', description = '', action = null }) => {
  return (
    <div className="empty-state">
      <h3 className="empty-state-title">{title}</h3>
      {description ? <p className="empty-state-desc">{description}</p> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
};

export default EmptyState;
