const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeRandomConfig } = require("../services/questionSelectionService");

test("chuẩn hóa số câu theo đúng ba difficulty của Question TV2", () => {
  assert.deepEqual(normalizeRandomConfig({ easy: "2", medium: 1, hard: 0 }), {
    easy: 2,
    medium: 1,
    hard: 0,
  });
});

test("không chấp nhận cấu hình random toàn số 0", () => {
  assert.throws(() => normalizeRandomConfig({ easy: 0, medium: 0, hard: 0 }), /ít nhất một câu hỏi/);
});

test("không chấp nhận số lượng âm hoặc số thập phân", () => {
  assert.throws(() => normalizeRandomConfig({ easy: -1, medium: 0, hard: 0 }), /số nguyên không âm/);
  assert.throws(() => normalizeRandomConfig({ easy: 1.5, medium: 0, hard: 0 }), /số nguyên không âm/);
});
