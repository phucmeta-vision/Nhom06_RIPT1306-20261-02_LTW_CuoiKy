const ROLES = Object.freeze({
  ADMIN: 'Admin',
  LECTURER: 'Lecturer',
  STUDENT: 'Student',
});

const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  LOCKED: 'locked',
});

const SUBJECT_STATUS = Object.freeze({
  ACTIVE: 'active',
  INACTIVE: 'inactive',
});

module.exports = {
  ROLES,
  USER_STATUS,
  SUBJECT_STATUS,
  ALL_ROLES: Object.values(ROLES),
  ALL_USER_STATUSES: Object.values(USER_STATUS),
  ALL_SUBJECT_STATUSES: Object.values(SUBJECT_STATUS),
};
