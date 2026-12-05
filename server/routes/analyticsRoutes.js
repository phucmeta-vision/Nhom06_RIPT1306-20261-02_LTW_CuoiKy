const express = require("express");
const router = express.Router();
const { getExamAnalytics } = require("../controllers/analyticsController");
const { requireAuth, requireLecturerOrAdmin } = require("../middleware/examAuth");

router.use(requireAuth, requireLecturerOrAdmin);
router.get("/exams/:examId", getExamAnalytics);

module.exports = router;
