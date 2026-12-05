const mongoose = require('mongoose');
const AppError = require('./AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (text = '') =>
  String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const validateRegisterPayload = ({ name, email, password } = {}) => {
  const errors = {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedName || trimmedName.length < 2) {
    errors.name = 'Họ và tên phải có ít nhất 2 ký tự';
  }
  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Email không hợp lệ';
  }
  if (!rawPassword || rawPassword.length < 6) {
    errors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }

  return {
    name: trimmedName,
    email: trimmedEmail,
    password: rawPassword,
  };
};

const validateLoginPayload = ({ email, password } = {}) => {
  const errors = {};
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Vui lòng nhập email hợp lệ';
  }
  if (!rawPassword) {
    errors.password = 'Vui lòng nhập mật khẩu';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }

  return {
    email: trimmedEmail,
    password: rawPassword,
  };
};

module.exports = {
  EMAIL_REGEX,
  isValidObjectId,
  escapeRegex,
  parsePagination,
  validateRegisterPayload,
  validateLoginPayload,
};
