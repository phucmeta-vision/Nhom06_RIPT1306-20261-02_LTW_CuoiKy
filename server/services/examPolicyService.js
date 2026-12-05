const createHttpError = (status, code, message) =>
  Object.assign(new Error(message), { status, statusCode: status, code });

function assertExamWindow(exam, now = new Date()) {
  if (!exam || exam.status === 'closed') {
    throw createHttpError(403, 'EXAM_CLOSED', 'Đề thi đã đóng.');
  }
  if (exam.status !== 'published') {
    throw createHttpError(403, 'EXAM_NOT_OPEN', 'Đề thi chưa được phát hành.');
  }

  const openAt = new Date(exam.openAt);
  const closeAt = new Date(exam.closeAt);

  if (now < openAt) {
    throw createHttpError(403, 'EXAM_NOT_OPEN', 'Chưa đến thời gian mở đề thi.');
  }
  if (now >= closeAt) {
    throw createHttpError(403, 'EXAM_CLOSED', 'Đã hết thời gian mở đề thi.');
  }
}

async function assertAttemptsAvailable({ Attempt, exam, studentId }) {
  const used = await Attempt.countDocuments({
    studentId,
    examId: exam._id,
  });
  if (used >= (exam.maxAttempts || 1)) {
    throw createHttpError(403, 'MAX_ATTEMPTS_REACHED', 'Bạn đã sử dụng hết số lần thi cho phép.');
  }
}

module.exports = {
  assertExamWindow,
  assertAttemptsAvailable,
};