// Logic dùng chung của Attempt: lọc đáp án, chốt bài, xử lý quá hạn, quét bài bị bỏ dở
const Attempt = require('../models/Attempt');
const Question = require('../models/Question'); // TV2
const { gradeAttempt } = require('./gradingService');

// Question (TV2): options[] = { id, content }, correctAnswers = [option.id]. KHÔNG dùng o._id.
const optId = (o) => String(o.id ?? o._id);

// Chỉ giữ câu thuộc attempt, option hợp lệ, single tối đa 1 đáp án
function sanitizeAnswers(questions, raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const q of questions) {
    const sel = raw[String(q._id)];
    if (!Array.isArray(sel)) continue;
    const valid = new Set((q.options || []).map(optId));
    let picked = [...new Set(sel.map(String))].filter((x) => valid.has(x));
    if (q.type === 'single') picked = picked.slice(0, 1);
    if (picked.length) clean[String(q._id)] = picked;
  }
  return clean;
}

async function loadQuestions(ids) {
  const rows = await Question.find({ _id: { $in: ids } }).lean();
  const map = new Map(rows.map((r) => [String(r._id), r]));
  return ids.map((id) => map.get(String(id))).filter(Boolean); // giữ thứ tự đề
}

// Chốt attempt – chỉ thành công 1 lần nhờ điều kiện status
async function finalize(attempt, { answers, markedQuestions, status }) {
  const questions = await loadQuestions(attempt.questionIds);
  const clean = sanitizeAnswers(questions, answers);
  const g = gradeAttempt(questions, clean);
  const updated = await Attempt.findOneAndUpdate(
    { _id: attempt._id, status: 'in-progress' },
    {
      $set: {
        answers: clean,
        markedQuestions: markedQuestions || attempt.markedQuestions || [],
        score: g.score,
        correctCount: g.correctCount,
        totalQuestions: g.total,
        submittedAt: new Date(),
        status,
      },
    },
    { returnDocument: 'after' }
  ).lean();
  return updated || (await Attempt.findById(attempt._id).lean()); // đã có request khác chốt trước
}

// Quá hạn mà chưa nộp -> chấm theo bản autosave cuối
async function settleIfExpired(a) {
  if (a.status === 'in-progress' && Date.now() > new Date(a.expiresAt).getTime()) {
    return finalize(a, { answers: a.answers, status: 'expired' });
  }
  return a;
}

// Thí sinh đóng tab và không quay lại: attempt vẫn "in-progress" mãi -> bảng điểm của TV3 thiếu bài.
// Quét định kỳ để chốt các attempt đã quá hạn (cộng thêm thời gian ân hạn cho request nộp đang bay).
async function sweepExpiredAttempts({ graceMs = 30 * 1000, limit = 100 } = {}) {
  const cutoff = new Date(Date.now() - graceMs);
  const stale = await Attempt.find({ status: 'in-progress', expiresAt: { $lt: cutoff } }).limit(limit).lean();
  let settled = 0;
  for (const a of stale) {
    const r = await finalize(a, { answers: a.answers, status: 'expired' });
    if (r && r.status === 'expired') settled += 1;
  }
  return settled;
}

function startAttemptSweeper(intervalMs = 60 * 1000) {
  const timer = setInterval(() => {
    sweepExpiredAttempts().catch((e) => console.error('Sweeper lỗi:', e.message));
  }, intervalMs);
  timer.unref(); // không giữ process sống
  return timer;
}

module.exports = { optId, sanitizeAnswers, loadQuestions, finalize, settleIfExpired, sweepExpiredAttempts, startAttemptSweeper };
