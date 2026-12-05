const mongoose = require('mongoose');
const { ALL_SUBJECT_STATUSES, SUBJECT_STATUS } = require('../constants/roles');

const subjectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Mã môn học không vượt quá 20 ký tự'],
    },
    name: {
      type: String,
      required: [true, 'Tên môn học không được để trống'],
      trim: true,
      minlength: [2, 'Tên môn học phải có ít nhất 2 ký tự'],
      maxlength: [120, 'Tên môn học không vượt quá 120 ký tự'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Mô tả không vượt quá 500 ký tự'],
    },
    status: {
      type: String,
      enum: {
        values: ALL_SUBJECT_STATUSES,
        message: 'Trạng thái môn học không hợp lệ (active hoặc inactive)',
      },
      default: SUBJECT_STATUS.ACTIVE,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

subjectSchema.index({ code: 1 }, { unique: true, sparse: true });
subjectSchema.index({ status: 1, name: 1 });

module.exports = mongoose.model('Subject', subjectSchema);
