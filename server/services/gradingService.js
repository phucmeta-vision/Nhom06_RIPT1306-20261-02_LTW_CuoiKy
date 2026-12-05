// D12 – chấm điểm tại server
// GRADING_MODE: 'all-or-nothing' (mặc định) | 'partial'  -> sửa theo quy tắc nhóm đã chốt
const MODE = process.env.GRADING_MODE || 'all-or-nothing';

function gradeQuestion(question, selected) {
  const correct = new Set((question.correctAnswers || []).map(String));
  const sel = [...new Set((selected || []).map(String))];
  if (!sel.length || !correct.size) return 0;

  if (question.type === 'single') {
    return sel.length === 1 && correct.has(sel[0]) ? 1 : 0;
  }
  const right = sel.filter((x) => correct.has(x)).length;
  const wrong = sel.length - right;
  if (MODE === 'partial') return wrong > 0 ? 0 : right / correct.size;
  return wrong === 0 && right === correct.size ? 1 : 0;
}

// Trả về điểm thang 10
function gradeAttempt(questions, answers) {
  let points = 0;
  for (const q of questions) points += gradeQuestion(q, answers[String(q._id)]);
  const total = questions.length || 1;
  return {
    score: Math.round((points / total) * 10 * 100) / 100,
    correctCount: Math.round(points * 100) / 100,
    total: questions.length,
  };
}

module.exports = { gradeQuestion, gradeAttempt };
