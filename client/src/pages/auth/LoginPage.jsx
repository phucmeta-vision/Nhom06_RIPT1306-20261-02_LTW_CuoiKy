import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getDefaultRouteByRole = (role) => {
  if (role === 'Admin') return '/admin/dashboard';
  if (role === 'Lecturer') return '/lecturer/questions';
  return '/student/exams';
};

const LoginPage = () => {
  const { login, isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailInputRef = useRef(null);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  if (isAuthenticated && currentUser) {
    return <Navigate to={getDefaultRouteByRole(currentUser.role)} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Vui lòng nhập email hợp lệ';
    }
    if (!formData.password) {
      errors.password = 'Vui lòng nhập mật khẩu';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');
    try {
      const user = await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      const fallbackPath = getDefaultRouteByRole(user.role);
      const fromPath = location.state?.from?.pathname;
      navigate(fromPath || fallbackPath, { replace: true });
    } catch (error) {
      if (error.errors) {
        setFieldErrors((prev) => ({ ...prev, ...error.errors }));
      }
      setApiError(error.message || 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <div className="auth-card-header">
        <h1>Đăng nhập</h1>
        <p>Truy cập hệ thống thi trắc nghiệm trực tuyến</p>
      </div>

      <Alert type="error" message={apiError} onClose={() => setApiError('')} />

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <InputField
          name="email"
          label="Email"
          type="email"
          inputRef={emailInputRef}
          value={formData.email}
          onChange={handleChange}
          placeholder="nhapemail@quiz.edu.vn"
          error={fieldErrors.email}
          required
          autoComplete="email"
        />

        <InputField
          name="password"
          label="Mật khẩu"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Nhập mật khẩu"
          error={fieldErrors.password}
          required
          autoComplete="current-password"
        />

        <Button
          type="submit"
          variant="primary"
          className="btn--full"
          loading={submitting}
        >
          Đăng nhập
        </Button>
      </form>

      <p className="auth-switch">
        Chưa có tài khoản thí sinh? <Link to="/register">Đăng ký ngay</Link>
      </p>
    </section>
  );
};

export default LoginPage;
