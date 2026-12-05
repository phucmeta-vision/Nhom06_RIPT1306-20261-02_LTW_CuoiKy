const mongoose = require('mongoose');
const Question = require('../models/Question');
const Exam = require('../models/Exam');
const Attempt = require('../models/Attempt');
const Subject = require('../models/Subject');
const { ROLES } = require('../constants/roles');

const escapeRegex = (text = '') =>
  String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const VALID_TYPES = ['single', 'multiple'];
const VALID_DIFFICULTIES = ['easy', 'medium', 'hard'];

const validateQuestionPayload = async (body = {}, isUpdate = false) => {
  const { subjectId, content, options, correctAnswers, type, difficulty } = body;

  if (!isUpdate || subjectId !== undefined) {
    if (!subjectId || !isValidId(subjectId)) {
      return { error: 'subjectId không hợp lệ' };
    }
    const subjectExists = await Subject.exists({ _id: subjectId });
    if (!subjectExists) {
      return { error: 'Môn học không tồn tại' };
    }
  }

  if (!isUpdate || content !== undefined) {
    if (typeof content !== 'string' || !content.trim()) {
      return { error: 'Nội dung câu hỏi không được để trống' };
    }
  }

  if (!isUpdate || type !== undefined) {
    if (!VALID_TYPES.includes(type)) {
      return { error: 'Loại câu hỏi chỉ nhận single hoặc multiple' };
    }
  }

  if (difficulty !== undefined && !VALID_DIFFICULTIES.includes(difficulty)) {
    return { error: 'Độ khó chỉ nhận easy, medium hoặc hard' };
  }

  if (!isUpdate || options !== undefined || correctAnswers !== undefined || type !== undefined) {
    if (options !== undefined) {
      if (!Array.isArray(options) || options.length < 2) {
        return { error: 'Câu hỏi phải có ít nhất 2 lựa chọn' };
      }
      const optionIds = new Set();
      for (const opt of options) {
        if (!opt || !opt.id || typeof opt.content !== 'string' || !opt.content.trim()) {
          return { error: 'Mỗi lựa chọn phải có id và nội dung hợp lệ' };
        }
        if (optionIds.has(String(opt.id))) {
          return { error: 'Mã lựa chọn (option.id) không được trùng nhau' };
        }
        optionIds.add(String(opt.id));
      }

      if (correctAnswers !== undefined) {
        if (!Array.isArray(correctAnswers) || correctAnswers.length === 0) {
          return { error: 'Phải chọn ít nhất 1 đáp án đúng' };
        }
        const invalidAnswers = correctAnswers.filter((ans) => !optionIds.has(String(ans)));
        if (invalidAnswers.length > 0) {
          return { error: 'Đáp án đúng phải nằm trong danh sách lựa chọn' };
        }
        if (type === 'single' && correctAnswers.length !== 1) {
          return { error: 'Câu hỏi một đáp án chỉ được có đúng 1 đáp án đúng' };
        }
      }
    }
  }

  return { error: null };
};

const getQuestions = async (req, res) => {
  try {
    const {
      subjectId = '',
      difficulty = '',
      type = '',
      search = '',
      q = '',
      page,
      limit,
    } = req.query;

    const filter = {};
    if (subjectId) {
      if (!isValidId(subjectId)) {
        return res.status(400).json({ success: false, message: 'subjectId không hợp lệ' });
      }
      filter.subjectId = subjectId;
    }
    if (difficulty && VALID_DIFFICULTIES.includes(difficulty)) {
      filter.difficulty = difficulty;
    }
    if (type && VALID_TYPES.includes(type)) {
      filter.type = type;
    }
    const keyword = (search || q).trim();
    if (keyword) {
      filter.content = { $regex: escapeRegex(keyword), $options: 'i' };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [questions, totalQuestions] = await Promise.all([
      Question.find(filter)
        .populate('subjectId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Question.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Lấy danh sách câu hỏi thành công',
      data: questions,
      pagination: {
        currentPage: pageNum,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(totalQuestions / limitNum)),
        totalQuestions,
        total: totalQuestions,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách câu hỏi',
      error: error.message,
    });
  }
};

const getQuestionById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID câu hỏi không hợp lệ' });
    }
    const question = await Question.findById(req.params.id).populate('subjectId', 'name code');
    if (!question) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy câu hỏi' });
    }
    return res.status(200).json({
      success: true,
      data: question,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy chi tiết câu hỏi',
      error: error.message,
    });
  }
};

const createQuestion = async (req, res) => {
  try {
    const validation = await validateQuestionPayload(req.body, false);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const { subjectId, content, options, correctAnswers, type, difficulty } = req.body;
    const newQuestion = await Question.create({
      subjectId,
      content: content.trim(),
      options: options.map((o) => ({ id: String(o.id), content: o.content.trim() })),
      correctAnswers: correctAnswers.map(String),
      type,
      difficulty: difficulty || 'easy',
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Thêm câu hỏi thành công',
      data: newQuestion,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Không thể thêm câu hỏi',
      error: error.message,
    });
  }
};

const updateQuestion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID câu hỏi không hợp lệ' });
    }

    const existing = await Question.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy câu hỏi' });
    }

    const isOwner = String(existing.createdBy) === String(req.user._id);
    if (req.user.role !== ROLES.ADMIN && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền sửa câu hỏi của giảng viên khác',
      });
    }

    const merged = {
      subjectId: req.body.subjectId ?? existing.subjectId,
      content: req.body.content ?? existing.content,
      options: req.body.options ?? existing.options,
      correctAnswers: req.body.correctAnswers ?? existing.correctAnswers,
      type: req.body.type ?? existing.type,
      difficulty: req.body.difficulty ?? existing.difficulty,
    };

    const validation = await validateQuestionPayload(merged, true);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    // Câu hỏi thuộc đề đã có bài làm: không đổi nội dung/đáp án để điểm và phần xem lại không lệch.
    const norm = (opts) => JSON.stringify((opts || []).map((o) => [String(o.id), String(o.content).trim()]));
    const gradingChanged =
      String(merged.subjectId) !== String(existing.subjectId) ||
      String(merged.content).trim() !== existing.content ||
      merged.type !== existing.type ||
      norm(merged.options) !== norm(existing.options) ||
      JSON.stringify([...merged.correctAnswers].map(String).sort()) !==
        JSON.stringify([...existing.correctAnswers].map(String).sort());
    if (gradingChanged) {
      const examIds = await Exam.find({ questionIds: existing._id }).distinct('_id');
      if (examIds.length && (await Attempt.exists({ examId: { $in: examIds } }))) {
        return res.status(409).json({
          success: false,
          message: 'Câu hỏi thuộc đề đã có thí sinh làm bài, không thể sửa nội dung, đáp án hoặc môn học. Chỉ được đổi độ khó.',
        });
      }
    }

    existing.subjectId = merged.subjectId;
    existing.content = String(merged.content).trim();
    existing.options = merged.options.map((o) => ({
      id: String(o.id),
      content: String(o.content).trim(),
    }));
    existing.correctAnswers = merged.correctAnswers.map(String);
    existing.type = merged.type;
    existing.difficulty = merged.difficulty;

    await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Cập nhật câu hỏi thành công',
      data: existing,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Không thể cập nhật câu hỏi',
      error: error.message,
    });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID câu hỏi không hợp lệ' });
    }

    const existing = await Question.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy câu hỏi' });
    }

    const isOwner = String(existing.createdBy) === String(req.user._id);
    if (req.user.role !== ROLES.ADMIN && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa câu hỏi của giảng viên khác',
      });
    }

    const usedIn = await Exam.countDocuments({ questionIds: existing._id });
    if (usedIn > 0) {
      return res.status(409).json({
        success: false,
        message: `Không thể xóa: câu hỏi đang được dùng trong ${usedIn} đề thi. Hãy gỡ khỏi đề trước.`,
      });
    }

    await existing.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Xóa câu hỏi thành công',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa câu hỏi',
      error: error.message,
    });
  }
};

const searchQuestions = async (req, res) => {
  req.query.search = req.query.q || req.query.keyword || '';
  return getQuestions(req, res);
};

const filterBySubject = async (req, res) => getQuestions(req, res);
const filterByDifficulty = async (req, res) => getQuestions(req, res);
const filterByType = async (req, res) => getQuestions(req, res);
const paginateQuestions = async (req, res) => getQuestions(req, res);

module.exports = {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  searchQuestions,
  filterBySubject,
  filterByDifficulty,
  filterByType,
  paginateQuestions,
};
