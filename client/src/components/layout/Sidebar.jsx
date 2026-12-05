import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const NAV_BY_ROLE = {
  Admin: [
    { to: '/admin/dashboard', label: 'Tổng quan Admin' },
    { to: '/admin/users', label: 'Quản lý tài khoản' },
    { to: '/admin/subjects', label: 'Quản lý môn học' },
  ],
  Lecturer: [
    { to: '/lecturer/questions', label: 'Ngân hàng câu hỏi' },
    { to: '/lecturer/exams', label: 'Quản lý đề thi' },
  ],
  Student: [
    { to: '/student/exams', label: 'Kỳ thi đang mở', end: true },
    { to: '/student/exams/code', label: 'Nhập mã đề thi' },
    { to: '/student/history', label: 'Lịch sử làm bài' },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const links = NAV_BY_ROLE[currentUser?.role] || [];

  return (
    <>
      {isOpen ? (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}
      <aside className={`app-sidebar ${isOpen ? 'app-sidebar--open' : ''}`}>
        <nav aria-label="Điều hướng chính" className="sidebar-nav">
          <p className="sidebar-section-title">Chức năng</p>
          <ul className="sidebar-list">
            {links.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={Boolean(item.end)}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
