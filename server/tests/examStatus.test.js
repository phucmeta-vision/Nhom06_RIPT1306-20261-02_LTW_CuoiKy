const test = require("node:test");
const assert = require("node:assert/strict");
const { getDisplayStatus } = require("../utils/examStatus");

const now = new Date("2026-11-24T10:00:00.000Z");

test("tính trạng thái nháp, đang mở và đã đóng theo thời gian", () => {
  assert.equal(getDisplayStatus({ status: "draft", openAt: "2026-11-24T09:00:00Z", closeAt: "2026-11-24T11:00:00Z" }, now), "draft");
  assert.equal(getDisplayStatus({ status: "published", openAt: "2026-11-25T09:00:00Z", closeAt: "2026-11-25T11:00:00Z" }, now), "draft");
  assert.equal(getDisplayStatus({ status: "published", openAt: "2026-11-24T09:00:00Z", closeAt: "2026-11-24T11:00:00Z" }, now), "open");
  assert.equal(getDisplayStatus({ status: "published", openAt: "2026-11-23T09:00:00Z", closeAt: "2026-11-23T11:00:00Z" }, now), "closed");
  assert.equal(getDisplayStatus({ status: "closed", openAt: "2026-11-24T09:00:00Z", closeAt: "2026-11-24T11:00:00Z" }, now), "closed");
});
