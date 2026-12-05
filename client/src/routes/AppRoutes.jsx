import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import MainLayout from '../components/layout/MainLayout';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import SubjectsPage from '../pages/admin/SubjectsPage';
import SubjectFormPage from '../pages/admin/SubjectFormPage';
import HomeRedirect from '../pages/common/HomeRedirect';
import UnauthorizedPage from '../pages/common/UnauthorizedPage';
import NotFoundPage from '../pages/common/NotFoundPage';
import RoleModulePlaceholderPage from '../pages/common/RoleModulePlaceholderPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
        <Route path="/admin" element={<MainLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="subjects/new" element={<SubjectFormPage />} />
          <Route path="subjects/:id/edit" element={<SubjectFormPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Lecturer', 'Admin']} />}>
        <Route path="/lecturer" element={<MainLayout />}>
          <Route
            path="questions"
            element={
              <RoleModulePlaceholderPage
                title="Ngân hàng câu hỏi"
                owner="TV2"
                description="Quản lý câu hỏi một đáp án / nhiều đáp án đúng theo môn học và độ khó."
                showSubjects
              />
            }
          />
          <Route
            path="exams"
            element={
              <RoleModulePlaceholderPage
                title="Quản lý đề thi"
                owner="TV3"
                description="Tạo đề thi thủ công hoặc bốc ngẫu nhiên N câu theo độ khó và sinh mã đề."
                showSubjects
              />
            }
          />
          <Route
            path="scores"
            element={
              <RoleModulePlaceholderPage
                title="Bảng điểm & Thống kê"
                owner="TV3"
                description="Xem bảng điểm phân trang/sắp xếp server-side, điểm trung bình và phổ điểm."
              />
            }
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Student', 'Admin']} />}>
        <Route path="/student" element={<MainLayout />}>
          <Route
            path="exams"
            element={
              <RoleModulePlaceholderPage
                title="Kỳ thi đang mở"
                owner="TV4"
                description="Xem danh sách kỳ thi đang mở, nhập mã đề và bắt đầu làm bài thi."
                showSubjects
              />
            }
          />
          <Route
            path="history"
            element={
              <RoleModulePlaceholderPage
                title="Lịch sử làm bài"
                owner="TV4"
                description="Xem điểm số, đáp án sau khi nộp bài và lịch sử các lần dự thi."
              />
            }
          />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
