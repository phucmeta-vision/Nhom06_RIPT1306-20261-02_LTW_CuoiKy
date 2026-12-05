const test = require("node:test");
const assert = require("node:assert/strict");
const { getUserId, isAdmin } = require("../middleware/examAuth");

test("lấy user ID theo các dạng payload TV1 thường dùng", () => {
  assert.equal(getUserId({ _id: "u1" }), "u1");
  assert.equal(getUserId({ userId: "u2" }), "u2");
  assert.equal(getUserId({ sub: "u3" }), "u3");
});

test("chỉ nhận diện Admin theo đúng giá trị role", () => {
  assert.equal(isAdmin({ role: "Admin" }), true);
  assert.equal(isAdmin({ role: "quản trị" }), false);
  assert.equal(isAdmin({ role: "lecturer" }), false);
});
