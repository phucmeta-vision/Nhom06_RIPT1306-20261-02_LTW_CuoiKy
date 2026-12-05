const AppError = require('../utils/AppError');

const handleCastErrorDB = (err) =>
  new AppError(`Giá trị không hợp lệ cho trường ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err) => {
  const fields = Object.keys(err.keyValue || {});
  const field = fields[0] || 'dữ liệu';
  const fieldLabels = {
    email: 'Email',
    code: 'Mã',
    name: 'Tên',
  };
  const label = fieldLabels[field] || field;
  const errors = field ? { [field]: `${label} đã tồn tại trong hệ thống` } : null;
  return new AppError(`${label} đã tồn tại trong hệ thống`, 400, errors);
};

const handleValidationErrorDB = (err) => {
  const errors = {};
  Object.values(err.errors || {}).forEach((item) => {
    errors[item.path] = item.message;
  });
  const firstMessage = Object.values(errors)[0] || 'Dữ liệu đầu vào không hợp lệ';
  return new AppError(firstMessage, 400, errors);
};

const handleJWTError = () =>
  new AppError('Token không hợp lệ. Vui lòng đăng nhập lại', 401);

const handleJWTExpiredError = () =>
  new AppError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại', 401);

const notFound = (req, _res, next) => {
  next(new AppError(`Không tìm thấy đường dẫn ${req.originalUrl}`, 404));
};

const errorHandler = (err, _req, res, _next) => {
  let normalizedError = err;

  if (!(normalizedError instanceof AppError)) {
    if (err.name === 'CastError') {
      normalizedError = handleCastErrorDB(err);
    } else if (err.code === 11000) {
      normalizedError = handleDuplicateFieldsDB(err);
    } else if (err.name === 'ValidationError') {
      normalizedError = handleValidationErrorDB(err);
    } else if (err.name === 'JsonWebTokenError') {
      normalizedError = handleJWTError();
    } else if (err.name === 'TokenExpiredError') {
      normalizedError = handleJWTExpiredError();
    } else {
      normalizedError = new AppError(
        err.message || 'Đã xảy ra lỗi hệ thống',
        err.statusCode || 500
      );
    }
  }

  const statusCode = normalizedError.statusCode || 500;
  const payload = {
    success: false,
    message: normalizedError.message || 'Đã xảy ra lỗi hệ thống',
  };

  if (normalizedError.errors) {
    payload.errors = normalizedError.errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  notFound,
  errorHandler,
};
