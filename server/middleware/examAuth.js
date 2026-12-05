const authenticate = require('./auth');
const AppError = require('../utils/AppError');
const { ROLES } = require('../constants/roles');

const getUserId = (user) =>
  user?._id || user?.id || user?.userId || user?.sub || null;

const isAdmin = (user) => user?.role === ROLES.ADMIN;

const requireLecturerOrAdmin = (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Vui lòng đăng nhập để tiếp tục', 401));
  }
  if (![ROLES.LECTURER, ROLES.ADMIN].includes(req.user.role)) {
    return next(
      new AppError('Chỉ Giảng viên hoặc Quản trị viên mới có quyền thực hiện thao tác này', 403)
    );
  }
  return next();
};

module.exports = {
  requireAuth: authenticate,
  requireLecturerOrAdmin,
  getUserId,
  isAdmin,
};
