const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const { getAttemptModel } = require("../services/attemptModelAdapter");
const { getUserId, isAdmin } = require("../middleware/examAuth");

async function getExamAnalytics(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.examId)) {
      return res.status(400).json({ success: false, message: "examId không hợp lệ." });
    }

    const examFilter = { _id: req.params.examId };
    if (!isAdmin(req.user)) {
      const userId = getUserId(req.user);
      if (!userId || !mongoose.isValidObjectId(userId)) {
        return res.status(404).json({ success: false, message: "Không tìm thấy đề thi." });
      }
      examFilter.createdBy = userId;
    }
    const exam = await Exam.findOne(examFilter).select("_id title code").lean();
    if (!exam) return res.status(404).json({ success: false, message: "Không tìm thấy đề thi." });

    const Attempt = getAttemptModel();
    if (!Attempt) {
      return res.status(503).json({
        success: false,
        message: "Chưa có Attempt model của TV4. Hãy bổ sung model theo TV3_INTEGRATION.md.",
      });
    }

    // Không giả định thang điểm của TV4; `$bucketAuto` tự chia tối đa 10 nhóm
    // theo miền giá trị score đang có trong dữ liệu MongoDB.
    const result = await Attempt.aggregate([
      { $match: { examId: new mongoose.Types.ObjectId(String(exam._id)), score: { $type: "number" } } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                averageScore: { $avg: "$score" },
                highestScore: { $max: "$score" },
                lowestScore: { $min: "$score" },
                totalAttempts: { $sum: 1 },
              },
            },
          ],
          distribution: [
            {
              // Thang 10, mỗi khoảng 1 điểm; mốc cuối 10.0001 để điểm 10 nằm trong nhóm 9–10.
              $bucket: {
                groupBy: "$score",
                boundaries: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.0001],
                default: "other",
                output: { count: { $sum: 1 } },
              },
            },
          ],
        },
      },
    ]);

    const aggregate = result[0] || { summary: [], distribution: [] };
    const summary = aggregate.summary[0] || {
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      totalAttempts: 0,
    };
    const countByLower = new Map(
      aggregate.distribution.filter((b) => typeof b._id === "number").map((b) => [b._id, b.count])
    );
    const distribution = Array.from({ length: 10 }, (_, i) => ({
      range: `${i}–${i + 1}`,
      count: countByLower.get(i) || 0,
    }));

    return res.status(200).json({
      success: true,
      exam: { id: exam._id, title: exam.title, code: exam.code },
      data: {
        averageScore: Number(Number(summary.averageScore || 0).toFixed(2)),
        highestScore: Number(summary.highestScore || 0),
        lowestScore: Number(summary.lowestScore || 0),
        totalAttempts: summary.totalAttempts,
        distribution,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Không thể tạo thống kê đề thi.", error: error.message });
  }
}

module.exports = { getExamAnalytics };
