const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { USER_STATUS } = require('../constants/roles');

const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Vui lòng đăng nhập để tiếp tục', 401));
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next(new AppError('Token xác thực không hợp lệ', 401));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new AppError('Thiếu cấu hình JWT_SECRET trên máy chủ', 500));
  }

  const decoded = jwt.verify(token, secret);
  const user = await User.findById(decoded.userId).select('-password');

  if (!user) {
    return next(new AppError('Tài khoản không tồn tại hoặc đã bị xóa', 401));
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    return next(new AppError('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên', 403));
  }

  req.user = user;
  return next();
});

module.exports = authenticate;
module.exports.authenticate = authenticate;
module.exports.requireAuth = authenticate;
