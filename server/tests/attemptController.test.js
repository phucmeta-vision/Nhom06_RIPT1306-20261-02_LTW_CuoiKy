// Test controller bằng stub model (không cần MongoDB)
const test = require('node:test');
const assert = require('node:assert/strict');
const Attempt = require('../models/Attempt');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const c = require('../controllers/attemptController');
const { requireStudent } = require('../middleware/studentAuth');

const ME = '64f000000000000000000001';
const OTHER = '64f000000000000000000002';
const QID = ['64f0000000000000000000a1', '64f0000000000000000000a2'];
const questions = [
  { _id: QID[0], type: 'single', content: 'Q1', difficulty: 'easy', correctAnswers: ['o1'],
    options: [{ _id: 'x1', id: 'o1', content: 'A' }, { _id: 'x2', id: 'o2', content: 'B' }] },
  { _id: QID[1], type: 'multiple', content: 'Q2', difficulty: 'easy', correctAnswers: ['o1', 'o2'],
    options: [{ _id: 'x3', id: 'o1', content: 'A' }, { _id: 'x4', id: 'o2', content: 'B' }, { _id: 'x5', id: 'o3', content: 'C' }] },
];

const lean = (v) => ({ lean: async () => v, select() { return this; }, populate() { return this; }, sort() { return this; } });
const mkRes = () => ({ code: 200, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } });

function mkAttempt(over = {}) {
  return { _id: '64f0000000000000000000b1', studentId: ME, examId: '64f0000000000000000000c1', questionIds: QID,
    startedAt: new Date(), expiresAt: new Date(Date.now() + 600000), status: 'in-progress',
    answers: {}, markedQuestions: [], totalQuestions: 2, ...over };
}

function install(att) {
  let current = att;
  Attempt.findOne = (f) => lean(String(f.studentId) === ME && String(f._id || current._id) === String(current._id) ? current : null);
  Attempt.findById = () => lean(current);
  Attempt.findOneAndUpdate = (f, u) => {
    const ok = current.status === f.status;
    if (ok) current = { ...current, ...u.$set };
    return lean(ok ? current : null);
  };
  Question.find = () => lean(questions);
  Exam.findById = () => lean({ title: 'Đề 1' });
  return () => current;
}

test('submit: bỏ qua score client, server tự chấm', async () => {
  const get = install(mkAttempt());
  const res = mkRes();
  await c.submitAttempt({ studentId: ME, params: { id: get()._id },
    body: { score: 10, answers: { [QID[0]]: ['o1'], [QID[1]]: ['o1'] } } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.data.score, 5); // câu 1 đúng, câu 2 thiếu đáp án
  assert.equal(get().status, 'submitted');
});

test('submit lần 2 (retry mạng): không chấm lại, trả kết quả cũ', async () => {
  const get = install(mkAttempt({ status: 'submitted', score: 7, correctCount: 1.4 }));
  const res = mkRes();
  await c.submitAttempt({ studentId: ME, params: { id: get()._id }, body: { answers: {} } }, res);
  assert.equal(res.body.data.alreadySubmitted, true);
  assert.equal(res.body.data.score, 7);
});

test('nộp trễ quá hạn: bị từ chối 403, bài chốt theo autosave (expired)', async () => {
  const get = install(mkAttempt({ expiresAt: new Date(Date.now() - 60000), answers: { [QID[0]]: ['o1'] } }));
  const res = mkRes();
  await c.submitAttempt({ studentId: ME, params: { id: get()._id },
    body: { answers: { [QID[0]]: ['o2'], [QID[1]]: ['o1', 'o2'] } } }, res); // payload client bị bỏ qua
  assert.equal(res.code, 403);
  assert.equal(res.body.code, 'SUBMIT_LATE');
  assert.equal(get().status, 'expired');
  assert.equal(res.body.data.score, 5);
});

test('thí sinh khác đọc attempt của mình -> 404', async () => {
  const get = install(mkAttempt());
  const res = mkRes();
  await c.getAttemptState({ studentId: OTHER, params: { id: get()._id } }, res);
  assert.equal(res.code, 404);
});

test('câu hỏi khi đang thi KHÔNG chứa correctAnswers / _id của option', async () => {
  const get = install(mkAttempt());
  const res = mkRes();
  await c.getAttemptQuestions({ studentId: ME, params: { id: get()._id } }, res);
  const json = JSON.stringify(res.body);
  assert.equal(res.code, 200);
  assert.ok(!json.includes('correctAnswers'));
  assert.deepEqual(res.body.data.questions[0].options[0], { id: 'o1', text: 'A' });
});

test('chưa nộp thì không xem được đáp án (result 403)', async () => {
  const get = install(mkAttempt());
  const res = mkRes();
  await c.getAttemptResult({ studentId: ME, params: { id: get()._id } }, res);
  assert.equal(res.code, 403);
});

test('autosave loại option lạ, single chỉ giữ 1', async () => {
  const get = install(mkAttempt());
  let saved;
  Attempt.updateOne = async (f, u) => { saved = u.$set; return {}; };
  const res = mkRes();
  await c.saveProgress({ studentId: ME, params: { id: get()._id },
    body: { answers: { [QID[0]]: ['o1', 'o2', 'zzz'], [QID[1]]: ['o3', 'bad'] }, markedQuestions: [QID[1], 'x'], currentIndex: 99 } }, res);
  assert.deepEqual(saved.answers, { [QID[0]]: ['o1'], [QID[1]]: ['o3'] });
  assert.equal(saved.currentIndex, 1); // bị kẹp vào [0, số câu - 1]
  assert.deepEqual(saved.markedQuestions, [QID[1]]);
});

test('start: từ chối đề chưa mở (helper TV3) và hết lượt', async () => {
  Exam.findById = () => lean({ _id: 'e1', status: 'published', openAt: new Date(Date.now() + 3600e3),
    closeAt: new Date(Date.now() + 7200e3), duration: 30, maxAttempts: 1, questionIds: QID });
  let res = mkRes();
  await c.startAttempt({ studentId: ME, body: { examId: '64f0000000000000000000c1' } }, res);
  assert.equal(res.code, 403);
  assert.equal(res.body.code, 'EXAM_NOT_OPEN');

  Exam.findById = () => lean({ _id: 'e1', status: 'published', openAt: new Date(Date.now() - 3600e3),
    closeAt: new Date(Date.now() + 7200e3), duration: 30, maxAttempts: 1, questionIds: QID });
  Attempt.findOne = () => lean(null);
  Attempt.countDocuments = async () => 1;
  res = mkRes();
  await c.startAttempt({ studentId: ME, body: { examId: '64f0000000000000000000c1' } }, res);
  assert.equal(res.code, 403);
  assert.equal(res.body.code, 'MAX_ATTEMPTS_REACHED');
});

test('start hợp lệ: startedAt/expiresAt do server tạo, expiresAt <= closeAt', async () => {
  const closeAt = new Date(Date.now() + 10 * 60e3); // đóng sau 10 phút, đề dài 30 phút
  Exam.findById = () => lean({ _id: 'e1', status: 'published', openAt: new Date(Date.now() - 3600e3),
    closeAt, duration: 30, maxAttempts: 2, questionIds: QID });
  Attempt.findOne = () => lean(null);
  Attempt.countDocuments = async () => 0;
  let created;
  Attempt.create = async (d) => { created = d; return { toObject: () => ({ _id: 'n1', status: 'in-progress', ...d }) }; };
  const res = mkRes();
  await c.startAttempt({ studentId: ME, body: { examId: '64f0000000000000000000c1', startedAt: 'hack', score: 10 } }, res);
  assert.equal(res.code, 201);
  assert.equal(created.expiresAt.getTime(), closeAt.getTime());
  assert.ok(Math.abs(created.startedAt.getTime() - Date.now()) < 2000);
  assert.equal(created.score, undefined);
});

test('requireStudent: Lecturer bị 403, Student được qua và lấy id từ token', () => {
  let res = mkRes(); let called = false;
  requireStudent({ user: { _id: ME, role: 'Lecturer' } }, res, () => { called = true; });
  assert.equal(res.code, 403); assert.equal(called, false);
  const req = { user: { id: ME, role: 'Student' }, body: { studentId: OTHER } };
  requireStudent(req, mkRes(), () => { called = true; });
  assert.ok(called); assert.equal(req.studentId, ME);
});

test('restore: getAttemptState trả đáp án, đánh dấu, câu hiện tại và giờ server', async () => {
  const get = install(mkAttempt({ answers: { [QID[0]]: ['o1'] }, markedQuestions: [QID[1]], currentIndex: 1 }));
  const res = mkRes();
  await c.getAttemptState({ studentId: ME, params: { id: get()._id } }, res);
  const d = res.body.data;
  assert.equal(res.code, 200);
  assert.deepEqual(d.answers, { [QID[0]]: ['o1'] });
  assert.deepEqual(d.markedQuestions, [QID[1]]);
  assert.equal(d.currentIndex, 1);
  assert.ok(d.serverNow && d.expiresAt);
  assert.equal(d.status, 'in-progress');
});

test('restore: attempt hết hạn được server chốt (expired), không cho làm tiếp', async () => {
  const get = install(mkAttempt({ expiresAt: new Date(Date.now() - 60000), answers: { [QID[0]]: ['o1'] } }));
  const res = mkRes();
  await c.getAttemptState({ studentId: ME, params: { id: get()._id } }, res);
  assert.equal(res.body.data.status, 'expired');
  const res2 = mkRes();
  await c.getAttemptQuestions({ studentId: ME, params: { id: get()._id } }, res2);
  assert.equal(res2.code, 409);
});
