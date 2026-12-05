// Khung điều hướng cho khu vực thí sinh (ẩn thanh menu khi đang làm bài để tập trung)
import React from 'react';
import { NavLink, Outlet, useMatch } from 'react-router-dom';
import './StudentExam.css';

export default function StudentLayout() {
  const inExamRoom = useMatch({ path: '/student/attempts/:attemptId', end: true });
  return (
    <>
      {!inExamRoom && (
        <nav className="student-nav" aria-label="Khu vực thí sinh">
          <NavLink to="/student/exams">Kỳ thi đang mở</NavLink>
          <NavLink to="/student/enter-code">Nhập mã đề</NavLink>
          <NavLink to="/student/history">Lịch sử thi</NavLink>
        </nav>
      )}
      <Outlet />
    </>
  );
}
