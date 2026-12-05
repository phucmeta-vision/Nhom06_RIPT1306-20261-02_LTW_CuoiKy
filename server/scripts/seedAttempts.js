// Dữ liệu mẫu cho TV3 (bảng điểm, thống kê aggregation) và cho demo.
// Dùng:  cd server && node scripts/seedAttempts.js <MÃ_ĐỀ> [số_thí_sinh=20]
// Yêu cầu: đã có đề (TV3) với câu hỏi và các tài khoản Student (TV1). Script KHÔNG tạo user.
require('dotenv').config();
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { gradeAttempt } = require('../services/gradingService');
const { optId } = require('../services/attemptService');

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function fakeAnswers(questions, skill) {
  const answers = {};
  for (const q of questions) {
    if (Math.random() < 0.05) continue; // thỉnh thoảng bỏ trống
    const correct = (q.correctAnswers || []).map(String);
    if (Math.random() < skill) answers[String(q._id)] = correct;
    else {
      const wrong = (q.options || []).map(optId).filter((id) => !correct.includes(id));
      if (wrong.length) answers[String(q._id)] = [pick(wrong)];
    }
  }
  return answers;
}

async function main() {
  const [code, countArg] = process.argv.slice(2);
  if (!code) throw new Error('Thiếu mã đề. Ví dụ: node scripts/seedAttempts.js ABC123 20');
  if (!process.env.MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong .env');
  await mongoose.connect(process.env.MONGODB_URI);

  const exam = await Exam.findOne({ code: String(code).toUpperCase() }).lean();
  if (!exam) throw new Error(`Không tìm thấy đề có mã ${code}`);
  if (!exam.questionIds?.length) throw new Error('Đề chưa có câu hỏi');
  const questions = await Question.find({ _id: { $in: exam.questionIds } }).lean();

  const students = await mongoose.connection.collection('users')
    .find({ role: { $regex: /student|sinh.?vien|thi.?sinh/i } }).limit(Number(countArg) || 20).toArray();
  if (!students.length) throw new Error('Chưa có tài khoản Student nào (nhờ TV1 tạo trước).');

  const docs = [];
  for (const u of students) {
    const used = await Attempt.countDocuments({ studentId: u._id, examId: exam._id });
    if (used >= (exam.maxAttempts || 1)) continue; // không vượt maxAttempts
    const skill = rand(0.3, 0.95);
    const startedAt = new Date(new Date(exam.openAt).getTime() + rand(0, 1) * Math.max(new Date(exam.closeAt) - new Date(exam.openAt) - exam.duration * 60000, 0));
    const answers = fakeAnswers(questions, skill);
    const g = gradeAttempt(questions, answers);
    docs.push({
      studentId: u._id, examId: exam._id, questionIds: exam.questionIds, startedAt,
      expiresAt: new Date(startedAt.getTime() + exam.duration * 60000),
      submittedAt: new Date(startedAt.getTime() + rand(0.4, 0.95) * exam.duration * 60000),
      answers, markedQuestions: [], currentIndex: 0, status: 'submitted',
      score: g.score, correctCount: g.correctCount, totalQuestions: g.total,
    });
  }
  if (docs.length) await Attempt.insertMany(docs);
  console.log(`Đã tạo ${docs.length} attempt mẫu cho đề "${exam.title}" (bỏ qua ${students.length - docs.length} thí sinh đã hết lượt).`);
}

main().catch((e) => { console.error('Seed lỗi:', e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
