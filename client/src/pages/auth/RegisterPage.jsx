import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RegisterPage = () => {
  const { register, isAuthenticated, currentUser } = useAuth();
  const navigate = useNavigate();
  const nameInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  if (isAuthenticated && currentUser) {
    const target =
      currentUser.role === 'Admin'
        ? '/admin/dashboard'
        : currentUser.role === 'Lecturer'
          ? '/lecturer/questions'
          : '/student/exams';
    return <Navigate to={target} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Họ và tên phải có ít nhất 2 ký tự';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      errors.email = 'Email không hợp lệ';
    }
    if (!formData.password || formData.password.length < 6) {
      errors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }
    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Mật khẩu xác nhận không khớp';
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
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/student/exams', { replace: true });
    } catch (error) {
      if (error.errors) {
        setFieldErrors((prev) => ({ ...prev, ...error.errors }));
      }
      setApiError(error.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <div className="auth-card-header">
        <h1>Đăng ký tài khoản</h1>
        <p>Tạo tài khoản thí sinh để tham gia các kỳ thi trực tuyến</p>
      </div>

      <Alert type="error" message={apiError} onClose={() => setApiError('')} />

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <InputField
          name="name"
          label="Họ và tên"
          inputRef={nameInputRef}
          value={formData.name}
          onChange={handleChange}
          placeholder="Nguyễn Văn An"
          error={fieldErrors.name}
          required
          autoComplete="name"
        />

        <InputField
          name="email"
          label="Email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="student@quiz.edu.vn"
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
          placeholder="Ít nhất 6 ký tự"
          error={fieldErrors.password}
          required
          autoComplete="new-password"
        />

        <InputField
          name="confirmPassword"
          label="Xác nhận mật khẩu"
          type="password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Nhập lại mật khẩu"
          error={fieldErrors.confirmPassword}
          required
          autoComplete="new-password"
        />

        <Button
          type="submit"
          variant="primary"
          className="btn--full"
          loading={submitting}
        >
          Đăng ký tài khoản
        </Button>
      </form>

      <p className="auth-switch">
        Đã có tài khoản? <Link to="/login">Quay lại đăng nhập</Link>
      </p>
    </section>
  );
};

export default RegisterPage;
