function getDisplayStatus(exam, now = new Date()) {
  if (!exam) return 'draft';
  if (exam.status === 'draft') return 'draft';
  if (exam.status === 'closed') return 'closed';

  const openAt = new Date(exam.openAt);
  const closeAt = new Date(exam.closeAt);

  if (now >= closeAt) return 'closed';
  if (now >= openAt && now < closeAt) return 'open';
  return 'draft';
}

module.exports = { getDisplayStatus };
