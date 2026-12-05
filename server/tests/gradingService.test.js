const test = require('node:test');
const assert = require('node:assert/strict');
const { gradeAttempt } = require('../services/gradingService');

const qs = [
  { _id: '1', type: 'single', correctAnswers: ['a'] },
  { _id: '2', type: 'multiple', correctAnswers: ['a', 'b'] },
  { _id: '3', type: 'multiple', correctAnswers: ['a', 'b'] },
  { _id: '4', type: 'single', correctAnswers: ['c'] },
];

test('chấm single/multiple theo thang 10, chọn thiếu hoặc thừa đều 0 điểm câu đó', () => {
  const r = gradeAttempt(qs, { 1: ['a'], 2: ['a', 'b'], 3: ['a', 'c'] }); // câu 4 bỏ trống
  assert.equal(r.correctCount, 2);
  assert.equal(r.total, 4);
  assert.equal(r.score, 5);
});

test('single chọn 2 đáp án -> sai', () => {
  assert.equal(gradeAttempt([qs[0]], { 1: ['a', 'b'] }).score, 0);
});
