const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { ALL_SUBJECT_STATUSES, SUBJECT_STATUS } = require('../constants/roles');
const {
  isValidObjectId,
  escapeRegex,
  parsePagination,
} = require('../utils/validators');

const validateSubjectInput = ({ code, name, description, status }, isUpdate = false) => {
  const errors = {};
  const payload = {};

  if (!isUpdate || name !== undefined) {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (!trimmedName || trimmedName.length < 2) {
      errors.name = 'Tên môn học phải có ít nhất 2 ký tự';
    } else if (trimmedName.length > 120) {
      errors.name = 'Tên môn học không vượt quá 120 ký tự';
    } else {
      payload.name = trimmedName;
    }
  }

  if (code !== undefined) {
    const trimmedCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
    if (trimmedCode.length > 20) {
      errors.code = 'Mã môn học không vượt quá 20 ký tự';
    } else if (trimmedCode) {
      payload.code = trimmedCode;
    } else if (isUpdate) {
      payload.code = undefined;
    }
  }

  if (description !== undefined) {
    const trimmedDesc = typeof description === 'string' ? description.trim() : '';
    if (trimmedDesc.length > 500) {
      errors.description = 'Mô tả không vượt quá 500 ký tự';
    } else {
      payload.description = trimmedDesc;
    }
  }

  if (status !== undefined) {
    if (!ALL_SUBJECT_STATUSES.includes(status)) {
      errors.status = 'Trạng thái môn học không hợp lệ (active hoặc inactive)';
    } else {
      payload.status = status;
    }
  } else if (!isUpdate) {
    payload.status = SUBJECT_STATUS.ACTIVE;
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }

  return payload;
};

const getSubjects = asyncHandler(async (req, res) => {
  const { search = '', status = '' } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 10, 100);

  const filter = {};
  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { code: regex }, { description: regex }];
  }
  if (status && ALL_SUBJECT_STATUSES.includes(status)) {
    filter.status = status;
  }

  const [items, total, statusStats] = await Promise.all([
    Subject.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Subject.countDocuments(filter),
    Subject.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const summary = {
    totalSubjects: 0,
    activeSubjects: 0,
    inactiveSubjects: 0,
  };

  statusStats.forEach((entry) => {
    const count = entry.count || 0;
    summary.totalSubjects += count;
    if (entry._id === SUBJECT_STATUS.ACTIVE) {
      summary.activeSubjects = count;
    } else if (entry._id === SUBJECT_STATUS.INACTIVE) {
      summary.inactiveSubjects = count;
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

const getSubjectById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID môn học không hợp lệ', 400);
  }

  const subject = await Subject.findById(id).populate('createdBy', 'name email');
  if (!subject) {
    throw new AppError('Không tìm thấy môn học', 404);
  }

  return res.status(200).json({
    success: true,
    data: { subject },
  });
});

const createSubject = asyncHandler(async (req, res) => {
  const payload = validateSubjectInput(req.body || {}, false);

  const duplicateName = await Subject.findOne({
    name: new RegExp(`^${escapeRegex(payload.name)}$`, 'i'),
  });
  if (duplicateName) {
    throw new AppError('Tên môn học đã tồn tại', 400, {
      name: 'Tên môn học đã tồn tại',
    });
  }

  if (payload.code) {
    const duplicateCode = await Subject.findOne({ code: payload.code });
    if (duplicateCode) {
      throw new AppError('Mã môn học đã tồn tại', 400, {
        code: 'Mã môn học đã tồn tại',
      });
    }
  }

  const subject = await Subject.create({
    ...payload,
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    message: 'Tạo môn học thành công',
    data: { subject },
  });
});

const updateSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID môn học không hợp lệ', 400);
  }

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new AppError('Không tìm thấy môn học', 404);
  }

  const payload = validateSubjectInput(req.body || {}, true);

  if (payload.name) {
    const duplicateName = await Subject.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(payload.name)}$`, 'i'),
    });
    if (duplicateName) {
      throw new AppError('Tên môn học đã tồn tại', 400, {
        name: 'Tên môn học đã tồn tại',
      });
    }
    subject.name = payload.name;
  }

  if ('code' in payload) {
    if (payload.code) {
      const duplicateCode = await Subject.findOne({
        _id: { $ne: id },
        code: payload.code,
      });
      if (duplicateCode) {
        throw new AppError('Mã môn học đã tồn tại', 400, {
          code: 'Mã môn học đã tồn tại',
        });
      }
      subject.code = payload.code;
    } else {
      subject.code = undefined;
    }
  }

  if (payload.description !== undefined) {
    subject.description = payload.description;
  }

  if (payload.status !== undefined) {
    subject.status = payload.status;
  }

  await subject.save();

  return res.status(200).json({
    success: true,
    message: 'Cập nhật môn học thành công',
    data: { subject },
  });
});

const checkSubjectInUse = async (subjectId) => {
  const db = mongoose.connection.db;
  if (!db) {
    return false;
  }

  const objectId = new mongoose.Types.ObjectId(subjectId);
  const existingCollections = await db
    .listCollections({ name: { $in: ['questions', 'exams'] } })
    .toArray();
  const names = existingCollections.map((c) => c.name);

  if (names.includes('questions')) {
    const count = await db
      .collection('questions')
      .countDocuments({ subjectId: objectId }, { limit: 1 });
    if (count > 0) return true;
  }

  if (names.includes('exams')) {
    const count = await db
      .collection('exams')
      .countDocuments({ subjectId: objectId }, { limit: 1 });
    if (count > 0) return true;
  }

  return false;
};

const deleteSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('ID môn học không hợp lệ', 400);
  }

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new AppError('Không tìm thấy môn học', 404);
  }

  const inUse = await checkSubjectInUse(id);
  if (inUse) {
    throw new AppError(
      'Môn học đang được sử dụng trong câu hỏi hoặc đề thi, không thể xóa',
      400
    );
  }

  await subject.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Xóa môn học thành công',
    data: { id },
  });
});

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};
