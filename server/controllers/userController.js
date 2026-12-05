const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  ALL_ROLES,
  ALL_USER_STATUSES,
  ROLES,
  USER_STATUS,
} = require('../constants/roles');
const {
  EMAIL_REGEX,
  isValidObjectId,
  escapeRegex,
  parsePagination,
} = require('../utils/validators');

const getUsers = asyncHandler(async (req, res) => {
  const { search = '', role = '', status = '' } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 10, 100);

  const filter = {};
  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (role && ALL_ROLES.includes(role)) {
    filter.role = role;
  }
  if (status && ALL_USER_STATUSES.includes(status)) {
    filter.status = status;
  }

  const [items, total, roleStats] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
    User.aggregate([
      {
        $group: {
          _id: { role: '$role', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const summary = {
    totalUsers: 0,
    activeUsers: 0,
    lockedUsers: 0,
    byRole: {
      [ROLES.ADMIN]: 0,
      [ROLES.LECTURER]: 0,
      [ROLES.STUDENT]: 0,
    },
  };

  roleStats.forEach((entry) => {
    const count = entry.count || 0;
    summary.totalUsers += count;
    if (entry._id.status === USER_STATUS.ACTIVE) {
      summary.activeUsers += count;
    } else if (entry._id.status === USER_STATUS.LOCKED) {
      summary.lockedUsers += count;
    }
    if (entry._id.role && summary.byRole[entry._id.role] !== undefined) {
      summary.byRole[entry._id.role] += count;
    }
  });

  return res.status(200).json({
    success: true,
    data: {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary,
    },
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID tài khoản không hợp lệ', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('Không tìm thấy tài khoản', 404);
  }

  return res.status(200).json({
    success: true,
    data: { user },
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = ROLES.STUDENT, status = USER_STATUS.ACTIVE } =
    req.body || {};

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
  if (!ALL_ROLES.includes(role)) {
    errors.role = 'Vai trò không hợp lệ';
  }
  if (!ALL_USER_STATUSES.includes(status)) {
    errors.status = 'Trạng thái không hợp lệ';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }

  const existing = await User.findOne({ email: trimmedEmail });
  if (existing) {
    throw new AppError('Email đã được sử dụng', 400, {
      email: 'Email đã được sử dụng',
    });
  }

  const user = await User.create({
    name: trimmedName,
    email: trimmedEmail,
    password: rawPassword,
    role,
    status,
  });

  return res.status(201).json({
    success: true,
    message: 'Tạo tài khoản thành công',
    data: { user: user.toJSON() },
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID tài khoản không hợp lệ', 400);
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    throw new AppError('Không tìm thấy tài khoản', 404);
  }

  const { name, role, status } = req.body || {};
  const errors = {};
  const isSelf = req.user._id.toString() === targetUser._id.toString();

  if (name !== undefined) {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (trimmedName.length < 2) {
      errors.name = 'Họ và tên phải có ít nhất 2 ký tự';
    } else {
      targetUser.name = trimmedName;
    }
  }

  if (role !== undefined) {
    if (!ALL_ROLES.includes(role)) {
      errors.role = 'Vai trò không hợp lệ';
    } else if (isSelf && role !== ROLES.ADMIN) {
      errors.role = 'Không thể tự hạ quyền tài khoản Admin đang đăng nhập';
    } else {
      targetUser.role = role;
    }
  }

  if (status !== undefined) {
    if (!ALL_USER_STATUSES.includes(status)) {
      errors.status = 'Trạng thái tài khoản không hợp lệ';
    } else if (isSelf && status !== USER_STATUS.ACTIVE) {
      errors.status = 'Không thể tự khóa tài khoản Admin đang đăng nhập';
    } else {
      targetUser.status = status;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }

  await targetUser.save();

  return res.status(200).json({
    success: true,
    message: 'Cập nhật tài khoản thành công',
    data: { user: targetUser.toJSON() },
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID tài khoản không hợp lệ', 400);
  }

  const { status } = req.body || {};
  if (!ALL_USER_STATUSES.includes(status)) {
    throw new AppError('Trạng thái không hợp lệ (active hoặc locked)', 400, {
      status: 'Trạng thái không hợp lệ',
    });
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    throw new AppError('Không tìm thấy tài khoản', 404);
  }

  if (
    req.user._id.toString() === targetUser._id.toString() &&
    status !== USER_STATUS.ACTIVE
  ) {
    throw new AppError('Không thể tự khóa tài khoản đang đăng nhập', 400);
  }

  targetUser.status = status;
  await targetUser.save();

  return res.status(200).json({
    success: true,
    message:
      status === USER_STATUS.LOCKED
        ? 'Đã khóa tài khoản thành công'
        : 'Đã mở khóa tài khoản thành công',
    data: { user: targetUser.toJSON() },
  });
});

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
};
