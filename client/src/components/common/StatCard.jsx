import React from 'react';

const StatCard = ({ title, value, subtitle = '', accent = 'primary' }) => {
  return (
    <article className={`stat-card stat-card--${accent}`}>
      <p className="stat-card-title">{title}</p>
      <p className="stat-card-value">{value}</p>
      {subtitle ? <p className="stat-card-sub">{subtitle}</p> : null}
    </article>
  );
};

export default StatCard;
