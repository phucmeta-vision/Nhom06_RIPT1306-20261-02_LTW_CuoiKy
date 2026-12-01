const test = require("node:test");
const assert = require("node:assert/strict");
const { assertExamWindow, assertAttemptsAvailable } = require("../services/examPolicyService");

test("từ chối đề chưa đến giờ mở", () => {
  const exam = { status: "published", openAt: "2026-11-25T10:00:00.000Z", closeAt: "2026-11-25T11:00:00.000Z" };
  assert.throws(() => assertExamWindow(exam, new Date("2026-11-25T09:59:00.000Z")), { code: "EXAM_NOT_OPEN" });
});

test("từ chối đề đã qua giờ đóng", () => {
  const exam = { status: "published", openAt: "2026-11-25T10:00:00.000Z", closeAt: "2026-11-25T11:00:00.000Z" };
  assert.throws(() => assertExamWindow(exam, new Date("2026-11-25T11:00:00.000Z")), { code: "EXAM_CLOSED" });
});

test("từ chối khi thí sinh đã dùng hết lượt", async () => {
  const Attempt = { countDocuments: async () => 2 };
  await assert.rejects(
    assertAttemptsAvailable({ Attempt, exam: { _id: "exam1", maxAttempts: 2 }, studentId: "student1" }),
    { code: "MAX_ATTEMPTS_REACHED" },
  );
});
