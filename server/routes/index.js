const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const subjectRoutes = require('./subjectRoutes');
const questionRoutes = require('./questionRoutes');
const examRoutes = require('./examRoutes');
const attemptRoutes = require('./attemptRoutes');
const analyticsRoutes = require('./analyticsRoutes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Thi trắc nghiệm trực tuyến đang hoạt động',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/subjects', subjectRoutes);
router.use('/questions', questionRoutes);
router.use('/exams', examRoutes);
router.use('/attempts', attemptRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
