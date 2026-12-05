const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const { getAttemptModel } = require("../services/attemptModelAdapter");
const { getUserId, isAdmin } = require("../middleware/examAuth");

async function findOwnedExam(examId, req) {
  if (!mongoose.isValidObjectId(examId)) return null;
  const filter = { _id: examId };
  if (!isAdmin(req.user)) {
    const userId = getUserId(req.user);
    if (!userId || !mongoose.isValidObjectId(userId)) return null;
    filter.createdBy = userId;
  }
  return Exam.findOne(filter).lean();
}

function attemptModelUnavailable(res) {
  return res.status(503).json({
    success: false,
    message: "Chưa có Attempt model của TV4. Hãy bổ sung model theo TV3_INTEGRATION.md.",
  });
}

// GET /api/exams/:examId/scores?page=1&limit=20&sortBy=score&order=desc
async function getExamScores(req, res) {
  try {
    const exam = await findOwnedExam(req.params.examId, req);
    if (!exam) return res.status(404).json({ success: false, message: "Không tìm thấy đề thi." });

    const Attempt = getAttemptModel();
    if (!Attempt) return attemptModelUnavailable(res);

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const sortFields = { score: "score", submittedAt: "submittedAt", startedAt: "startedAt" };
    const sortField = sortFields[req.query.sortBy] || "submittedAt";
    const sortDirection = req.query.order === "asc" ? 1 : -1;
    const filter = { examId: new mongoose.Types.ObjectId(String(exam._id)) };
    // Mặc định chỉ liệt kê bài đã nộp/hết giờ; ?status=in-progress|submitted|expired|all để lọc khác.
    const statusParam = req.query.status || "finished";
    if (["in-progress", "submitted", "expired"].includes(statusParam)) filter.status = statusParam;
    else if (statusParam === "finished") filter.status = { $in: ["submitted", "expired"] };

    const [attempts, total] = await Promise.all([
      Attempt.find(filter)
        .select("studentId score startedAt submittedAt status createdAt")
        .populate("studentId", "name email")
        .sort({ [sortField]: sortDirection, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Attempt.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: attempts.map((attempt) => ({
        id: attempt._id,
        studentId: attempt.studentId?._id || attempt.studentId,
        student: attempt.studentId?._id
          ? { name: attempt.studentId.name, email: attempt.studentId.email }
          : null,
        score: typeof attempt.score === "number" ? attempt.score : null,
        startedAt: attempt.startedAt || null,
        submittedAt: attempt.submittedAt || null,
        status: attempt.status || null,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      sort: { sortBy: sortField, order: sortDirection === 1 ? "asc" : "desc" },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Không thể lấy bảng điểm.", error: error.message });
  }
}

module.exports = { getExamScores };
