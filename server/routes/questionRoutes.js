const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { ROLES } = require('../constants/roles');

const {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  searchQuestions,
  filterBySubject,
  filterByDifficulty,
  filterByType,
  paginateQuestions,
} = require('../controllers/questionController');

router.use(authenticate, authorize(ROLES.LECTURER, ROLES.ADMIN));

router.get('/search', searchQuestions);
router.get('/filter/subject', filterBySubject);
router.get('/filter/difficulty', filterByDifficulty);
router.get('/filter/type', filterByType);
router.get('/pagination', paginateQuestions);

router.get('/', getQuestions);
router.get('/:id', getQuestionById);
router.post('/', createQuestion);
router.put('/:id', updateQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;
