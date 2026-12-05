const test = require('node:test');
const assert = require('node:assert/strict');
const Attempt = require('../models/Attempt');
const Question = require('../models/Question');
const { sweepExpiredAttempts } = require('../services/attemptService');

const QID = ['64f0000000000000000000a1'];
const q = { _id: QID[0], type: 'single', correctAnswers: ['o1'], options: [{ id: 'o1', content: 'A' }, { id: 'o2', content: 'B' }] };
const lean = (v) => ({ limit() { return this; }, lean: async () => v });

test('sweeper: chốt attempt bỏ dở quá hạn thành expired, chấm theo bản autosave', async () => {
  const stale = { _id: 'a1', studentId: 's1', status: 'in-progress', questionIds: QID,
    expiresAt: new Date(Date.now() - 5 * 60e3), answers: { [QID[0]]: ['o1'] }, markedQuestions: [] };
  let cutoffUsed;
  Attempt.find = (f) => { cutoffUsed = f.expiresAt.$lt; return lean([stale]); };
  Question.find = () => lean([q]);
  let saved;
  Attempt.findOneAndUpdate = (f, u) => { saved = u.$set; return lean({ ...stale, ...u.$set }); };
  const n = await sweepExpiredAttempts({ graceMs: 30000 });
  assert.equal(n, 1);
  assert.equal(saved.status, 'expired');
  assert.equal(saved.score, 10);
  assert.ok(Date.now() - cutoffUsed.getTime() >= 29000); // có thời gian ân hạn
});

test('sweeper: attempt đã bị request khác chốt trước thì không tính', async () => {
  Attempt.find = () => lean([{ _id: 'a2', status: 'in-progress', questionIds: QID, expiresAt: new Date(0), answers: {} }]);
  Question.find = () => lean([q]);
  Attempt.findOneAndUpdate = () => lean(null);
  Attempt.findById = () => lean({ _id: 'a2', status: 'submitted' });
  assert.equal(await sweepExpiredAttempts(), 0);
});
