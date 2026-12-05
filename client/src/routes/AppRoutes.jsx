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
import QuestionListPage from '../pages/lecturer/QuestionListPage';
import QuestionFormPage from '../pages/lecturer/QuestionFormPage';
import ExamManagementPage from '../pages/lecturer/ExamManagementPage';
import ExamForm from '../pages/lecturer/ExamForm';
import ExamPreviewPage from '../pages/lecturer/ExamPreviewPage';
import ExamScoresPage from '../pages/lecturer/ExamScoresPage';
import AvailableExamsPage from '../pages/student/AvailableExamsPage';
import EnterExamCode from '../pages/student/EnterExamCode';
import TakeExamPage from '../pages/student/TakeExamPage';
import ResultPage from '../pages/student/ResultPage';
import AttemptHistoryPage from '../pages/student/AttemptHistoryPage';
import HomeRedirect from '../pages/common/HomeRedirect';
import UnauthorizedPage from '../pages/common/UnauthorizedPage';
import NotFoundPage from '../pages/common/NotFoundPage';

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
          <Route index element={<QuestionListPage />} />
          <Route path="questions" element={<QuestionListPage />} />
          <Route path="questions/new" element={<QuestionFormPage />} />
          <Route path="questions/:id/edit" element={<QuestionFormPage />} />
          <Route path="exams" element={<ExamManagementPage />} />
          <Route path="exams/new" element={<ExamForm />} />
          <Route path="exams/:id/edit" element={<ExamForm />} />
          <Route path="exams/:id/preview" element={<ExamPreviewPage />} />
          <Route path="exams/:id/scores" element={<ExamScoresPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Student']} />}>
        <Route path="/student" element={<MainLayout />}>
          <Route index element={<AvailableExamsPage />} />
          <Route path="exams" element={<AvailableExamsPage />} />
          <Route path="exams/code" element={<EnterExamCode />} />
          <Route path="attempts/:attemptId" element={<TakeExamPage />} />
          <Route path="attempts/:attemptId/result" element={<ResultPage />} />
          <Route path="history" element={<AttemptHistoryPage />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
