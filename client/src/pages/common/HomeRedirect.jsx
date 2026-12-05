import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Spinner from '../../components/common/Spinner';

const HomeRedirect = () => {
  const { isAuthenticated, currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loading">
        <Spinner label="Đang tải..." />
      </div>
    );
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role === 'Admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (currentUser.role === 'Lecturer') {
    return <Navigate to="/lecturer/questions" replace />;
  }

  return <Navigate to="/student/exams" replace />;
};

export default HomeRedirect;
