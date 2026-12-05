// D11 – Attempt restore flow
// Mở lại /student/attempts/:attemptId (F5, đóng tab, đổi máy):
//  1. Gọi API lấy trạng thái attempt + hạn nộp (server là nguồn sự thật về thời gian)
//  2. Attempt đã nộp / hết hạn -> xóa nháp, chuyển sang trang kết quả kèm thông báo
//  3. Attempt còn hạn -> lấy câu hỏi, gộp với bản nháp localStorage (bản mới hơn thắng)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { attemptApi } from '../services/attemptApi';
import { mergeAttemptSources, FINISHED_NOTICE } from '../features/restoreAttempt';

/**
 * @returns {{ phase: 'loading'|'ready'|'error', restored: null|{questions, meta, init, source}, error: string }}
 */
export default function useAttemptRestore({ attemptId, loadDraft, clearDraft }) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('loading');
  const [restored, setRestored] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setPhase('loading'); setRestored(null); setError('');

    (async () => {
      try {
        const a = await attemptApi.getAttempt(attemptId); // server tự chốt attempt quá hạn
        if (!alive) return;

        if (a.status !== 'in-progress') {
          clearDraft(); // dọn dữ liệu nháp của bài đã kết thúc
          navigate(`/student/attempts/${attemptId}/result`, {
            replace: true,
            state: { notice: FINISHED_NOTICE[a.status] || FINISHED_NOTICE.submitted },
          });
          return;
        }

        const { questions } = await attemptApi.getQuestions(attemptId);
        if (!alive) return;

        const init = mergeAttemptSources(a, loadDraft(), questions.map((q) => q._id));
        setRestored({
          questions,
          init,
          source: init.source,
          meta: { exam: a.exam, expiresAt: a.expiresAt, serverNow: a.serverNow },
        });
        setPhase('ready');
      } catch (e) {
        if (!alive) return;
        // 404: không phải bài của bạn / không tồn tại; 409: bài vừa kết thúc
        setError(e.status === 404 ? 'Không tìm thấy bài thi này.' : e.message);
        setPhase('error');
      }
    })();

    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId]);

  return { phase, restored, error };
}
