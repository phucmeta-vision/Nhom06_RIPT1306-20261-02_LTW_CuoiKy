const Question = require("../models/Question");
const Subject = require("../models/Subject");
const User = require("../models/User");

const mongoose = require("mongoose");
// Xử lý ký tự đặc biệt trong từ khóa tìm kiếm
const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};
// Kiểm tra ID MongoDB hợp lệ
const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Lấy danh sách câu hỏi
const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find()
      .populate("subjectId", "name code")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Lấy danh sách câu hỏi thành công",
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách câu hỏi",
      error: error.message,
    });
  }
};

// Thêm câu hỏi mới
const createQuestion = async (req, res) => {
  try {
    const { subjectId, createdBy } = req.body;

    // Kiểm tra ID môn học
    if (!isValidId(subjectId)) {
      return res.status(400).json({
        success: false,
        message: "ID môn học không hợp lệ",
      });
    }

    // Kiểm tra ID người tạo
    if (!isValidId(createdBy)) {
      return res.status(400).json({
        success: false,
        message: "ID người tạo không hợp lệ",
      });
    }

    // Kiểm tra môn học tồn tại
    const subject = await Subject.findById(subjectId);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy môn học",
      });
    }

    // Kiểm tra trạng thái môn học
    if (subject.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Không thể thêm câu hỏi vào môn học không hoạt động",
      });
    }

    // Kiểm tra người tạo tồn tại
    const user = await User.findById(createdBy);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người tạo câu hỏi",
      });
    }

    // Tạo câu hỏi
    const newQuestion = await Question.create(req.body);

    res.status(201).json({
      success: true,
      message: "Thêm câu hỏi thành công",
      data: newQuestion,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Không thể thêm câu hỏi",
      error: error.message,
    });
  }
};

// Cập nhật câu hỏi
const updateQuestion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID câu hỏi không hợp lệ",
      });
    }

    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi",
      });
    }

    Object.assign(question, req.body);

    const updatedQuestion = await question.save();

    res.status(200).json({
      success: true,
      message: "Cập nhật câu hỏi thành công",
      data: updatedQuestion,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Không thể cập nhật câu hỏi",
    });
  }
};
// Xóa câu hỏi
const deleteQuestion = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "ID câu hỏi không hợp lệ",
      });
    }

    const deletedQuestion = await Question.findByIdAndDelete(
      req.params.id
    );

    if (!deletedQuestion) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy câu hỏi",
      });
    }

    res.status(200).json({
      success: true,
      message: "Xóa câu hỏi thành công",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Không thể xóa câu hỏi",
      error: error.message,
    });
  }
};

// Tìm kiếm câu hỏi theo từ khóa
const searchQuestions = async (req, res) => {
  try {
    const { keyword } = req.query;
    const safeKeyword = escapeRegex(keyword || "");

    const questions = await Question.find({
      content: {
        $regex: safeKeyword,
        $options: "i",
      },
    }).sort({ createdAt: -1 });
    

    res.status(200).json({
      success: true,
      message: "Tìm kiếm câu hỏi thành công",
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi tìm kiếm câu hỏi",
      error: error.message,
    });
  }
};
// Lọc câu hỏi theo môn học
const filterBySubject = async (req, res) => {
  try {
    const { subjectId } = req.query;
    if (!isValidId(req.query.subjectId)) {
      return res.status(400).json({
        success: false,
        message: "ID môn học không hợp lệ",
      });
    }

    const questions = await Question.find({
      subjectId: subjectId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Lọc câu hỏi theo môn học thành công",
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lọc câu hỏi",
      error: error.message,
    });
  }
};
// Lọc câu hỏi theo độ khó
const filterByDifficulty = async (req, res) => {
  try {
    const { difficulty } = req.query;
    if (!["easy", "medium", "hard"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Độ khó không hợp lệ",
      });
    }

    const questions = await Question.find({
      difficulty: difficulty,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Lọc câu hỏi theo độ khó thành công",
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lọc câu hỏi",
      error: error.message,
    });
  }
};
// Lọc câu hỏi theo loại
const filterByType = async (req, res) => {
  try {
    const { type } = req.query;

    if (!["single", "multiple"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Loại câu hỏi không hợp lệ",
      });
    }

    const questions = await Question.find({
      type: type,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Lọc câu hỏi theo loại thành công",
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lọc câu hỏi",
      error: error.message,
    });
  }
};
// Phân trang danh sách câu hỏi
const paginateQuestions = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const { keyword = "", difficulty = "", type = "" } = req.query;

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Số trang không hợp lệ",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Số lượng câu hỏi mỗi trang phải từ 1 đến 100",
      });
    }

    if (difficulty && !["easy", "medium", "hard"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Độ khó không hợp lệ",
      });
    }

    if (type && !["single", "multiple"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Loại câu hỏi không hợp lệ",
      });
    }

    const filter = {};

    if (keyword.trim()) {
      filter.content = new RegExp(escapeRegex(keyword.trim()), "i");
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    if (type) {
      filter.type = type;
    }

    const skip = (page - 1) * limit;

    const [questions, totalQuestions] = await Promise.all([
      Question.find(filter)
        .populate("subjectId", "name code")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Question.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Lấy danh sách câu hỏi thành công",
      data: questions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalQuestions / limit),
        totalQuestions,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi phân trang câu hỏi",
      error: error.message,
    });
  }
};


module.exports = {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  searchQuestions,
  filterBySubject,
  filterByDifficulty,
  filterByType,
  paginateQuestions,
};
