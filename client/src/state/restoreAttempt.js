// D11 – Attempt restore flow (phần thuần, không phụ thuộc React để dễ test)
// Gộp trạng thái từ server và bản nháp localStorage: bản MỚI HƠN thắng nguyên khối
// (answers + markedQuestions + currentIndex cùng một nguồn nên không bị lẫn).

export function mergeAttemptSources(serverAttempt, draft, validQuestionIds) {
  const serverTs = serverAttempt.progressUpdatedAt ? new Date(serverAttempt.progressUpdatedAt).getTime() : 0;
  const useDraft = Boolean(draft && Number(draft.savedAt) > serverTs);
  const src = useDraft ? draft : serverAttempt;

  const valid = new Set(validQuestionIds);
  const answers = Object.fromEntries(
    Object.entries(src.answers || {}).filter(([qid, sel]) => valid.has(qid) && Array.isArray(sel) && sel.length)
  );
  const markedQuestions = (src.markedQuestions || []).filter((id) => valid.has(id));
  const total = validQuestionIds.length;
  const currentIndex = Math.min(Math.max(parseInt(src.currentIndex, 10) || 0, 0), Math.max(total - 1, 0));

  // needsSync: bản nháp mới hơn server -> autosave sẽ đẩy lên server ngay sau khi khôi phục
  return { answers, markedQuestions, currentIndex, total, source: useDraft ? 'draft' : 'server', needsSync: useDraft };
}

export const FINISHED_NOTICE = {
  submitted: 'Bài thi này đã được nộp, bạn không thể làm tiếp.',
  expired: 'Bài thi đã hết giờ và được nộp tự động, bạn không thể làm tiếp.',
};
