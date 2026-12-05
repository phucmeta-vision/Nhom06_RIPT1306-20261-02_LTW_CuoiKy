const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES, USER_STATUS } = require('../constants/roles');
const {
  validateRegisterPayload,
  validateLoginPayload,
} = require('../utils/validators');

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('Thiếu cấu hình JWT_SECRET trên máy chủ', 500);
  }

  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = validateRegisterPayload(req.body);

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email đã được sử dụng', 400, {
      email: 'Email đã được sử dụng',
    });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.STUDENT,
    status: USER_STATUS.ACTIVE,
  });

  const token = signToken(user);

  return res.status(201).json({
    success: true,
    message: 'Đăng ký tài khoản thành công',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLoginPayload(req.body);

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new AppError('Email hoặc mật khẩu không đúng', 401);
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new AppError(
      'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên',
      403
    );
  }

  const token = signToken(user);

  return res.status(200).json({
    success: true,
    message: 'Đăng nhập thành công',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

module.exports = {
  register,
  login,
  getMe,
};
