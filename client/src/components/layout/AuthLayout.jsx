import React from 'react';
import { Outlet } from 'react-router-dom';
import useTheme from '../../hooks/useTheme';
import Button from '../common/Button';

const AuthLayout = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="auth-shell">
      <header className="auth-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            Q
          </span>
          <div>
            <span className="brand-name">PTIT_EDU </span>
            <span className="brand-sub">Hệ thống thi trắc nghiệm trực tuyến</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={toggleTheme}>
          {isDark ? 'Chế độ sáng' : 'Chế độ tối'}
        </Button>
      </header>
      <main className="auth-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AuthLayout;
