import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useTheme from '../../hooks/useTheme';
import Badge from '../common/Badge';
import Button from '../common/Button';

const ROLE_LABELS = {
  Admin: 'Quản trị viên',
  Lecturer: 'Giảng viên',
  Student: 'Thí sinh',
};

const Header = ({ onToggleSidebar }) => {
  const { currentUser, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="app-header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Mở menu điều hướng"
        >
          ☰
        </button>
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            Q
          </span>
          <div>
            <span className="brand-name">QuizMaster</span>
            <span className="brand-sub">Thi trắc nghiệm trực tuyến</span>
          </div>
        </div>
      </div>

      <div className="app-header-right">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label="Đổi giao diện sáng tối"
        >
          {isDark ? 'Chế độ sáng' : 'Chế độ tối'}
        </Button>

        {currentUser ? (
          <div className="user-pill">
            <div className="user-pill-info">
              <span className="user-pill-name">{currentUser.name}</span>
              <Badge variant="info">
                {ROLE_LABELS[currentUser.role] || currentUser.role}
              </Badge>
            </div>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Đăng xuất
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
};

export default Header;
