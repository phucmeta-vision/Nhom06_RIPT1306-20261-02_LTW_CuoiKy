const { selectManualQuestions } = require('./manualQuestionSelection');
const {
  DIFFICULTIES,
  normalizeRandomConfig,
  selectRandomQuestions,
} = require('./randomQuestionService');

module.exports = {
  DIFFICULTIES,
  normalizeRandomConfig,
  selectRandomQuestions,
  selectManualQuestions,
};