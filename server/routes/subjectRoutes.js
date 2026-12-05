const express = require('express');
const {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { ROLES } = require('../constants/roles');

const router = express.Router();

router.use(authenticate);

router.get('/', getSubjects);
router.get('/:id', getSubjectById);
router.post('/', authorize(ROLES.ADMIN), createSubject);
router.put('/:id', authorize(ROLES.ADMIN), updateSubject);
router.delete('/:id', authorize(ROLES.ADMIN), deleteSubject);

module.exports = router;
