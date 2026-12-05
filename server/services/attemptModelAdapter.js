const Attempt = require('../models/Attempt');

function getAttemptModel() {
  return Attempt;
}

module.exports = { getAttemptModel };
