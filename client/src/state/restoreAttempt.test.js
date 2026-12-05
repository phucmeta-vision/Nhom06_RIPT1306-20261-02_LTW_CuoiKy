import { mergeAttemptSources } from './restoreAttempt';

const ids = ['q1', 'q2', 'q3'];
const server = {
  answers: { q1: ['a'] }, markedQuestions: ['q2'], currentIndex: 1,
  progressUpdatedAt: '2026-12-04T08:00:00.000Z',
};

test('bản nháp mới hơn server -> dùng nháp và đánh dấu cần đồng bộ', () => {
  const draft = { answers: { q1: ['b'], q3: ['c'] }, markedQuestions: [], currentIndex: 2, savedAt: Date.parse('2026-12-04T08:00:30.000Z') };
  const r = mergeAttemptSources(server, draft, ids);
  expect(r.source).toBe('draft');
  expect(r.needsSync).toBe(true);
  expect(r.answers).toEqual({ q1: ['b'], q3: ['c'] });
  expect(r.currentIndex).toBe(2);
});

test('server mới hơn nháp (vd đổi máy) -> dùng server, kể cả câu hiện tại', () => {
  const draft = { answers: { q1: ['z'] }, markedQuestions: [], currentIndex: 0, savedAt: Date.parse('2026-12-04T07:00:00.000Z') };
  const r = mergeAttemptSources(server, draft, ids);
  expect(r.source).toBe('server');
  expect(r.answers).toEqual({ q1: ['a'] });
  expect(r.markedQuestions).toEqual(['q2']);
  expect(r.currentIndex).toBe(1);
});

test('không có nháp -> dùng server; lọc câu không thuộc đề; kẹp currentIndex', () => {
  const r = mergeAttemptSources({ ...server, answers: { q1: ['a'], zzz: ['x'] }, currentIndex: 99 }, null, ids);
  expect(r.answers).toEqual({ q1: ['a'] });
  expect(r.currentIndex).toBe(2);
});
