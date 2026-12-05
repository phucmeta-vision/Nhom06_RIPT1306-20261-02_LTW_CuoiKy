import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../../services/api";
import "./ExamPages.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleString("vi-VN") : "—";
}

export default function ExamPreviewPage() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get(`/exams/${id}`)
      .then(({ data }) => { if (active) setExam(data.data); })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <main className="exam-shell"><div className="panel empty-cell">Đang tải bản xem trước…</div></main>;
  if (error) return <main className="exam-shell"><div className="alert alert--error">{error}</div><Link to="/lecturer/exams">Quay lại danh sách</Link></main>;
  if (!exam) return null;

  const questions = exam.questions || [];
  const randomTotal = Object.values(exam.randomConfig || {}).reduce((total, value) => total + Number(value || 0), 0);

  return (
    <main className="exam-shell exam-shell-narrow">
      <header className="exam-topbar">
        <div>
          <div className="eyebrow">PTIT EDU · XEM TRƯỚC</div>
          <h1>{exam.title}</h1>
          <p className="page-subtitle">Kiểm tra cấu hình trước khi chia sẻ mã đề.</p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" to="/lecturer/exams">Danh sách</Link>
          <Link className="button button-primary" to={`/lecturer/exams/${exam._id}/edit`}>Chỉnh sửa</Link>
        </div>
      </header>

      <section className="panel preview-summary">
        <div className="preview-code-block">
          <span>MÃ ĐỀ THI</span>
          <strong>{exam.code}</strong>
        </div>
        <div className="preview-stats">
          <div><span>Số câu hỏi</span><strong>{exam.questionCount ?? exam.questionIds?.length ?? 0}</strong></div>
          <div><span>Thời lượng</span><strong>{exam.duration} phút</strong></div>
          <div><span>Số lần thi</span><strong>{exam.maxAttempts}</strong></div>
          <div><span>Hình thức</span><strong>{exam.selectionMode === "random" ? "Ngẫu nhiên" : "Thủ công"}</strong></div>
        </div>
        <div className="preview-details">
          <div><span>Môn học (Subject ID)</span><strong>{String(exam.subjectId?._id || exam.subjectId)}</strong></div>
          <div><span>Mở đề</span><strong>{formatDate(exam.openAt)}</strong></div>
          <div><span>Đóng đề</span><strong>{formatDate(exam.closeAt)}</strong></div>
          <div><span>Trạng thái</span><strong className={`status-pill status-${exam.displayStatus || exam.status}`}>{exam.displayStatus || exam.status}</strong></div>
        </div>
      </section>

      {exam.selectionMode === "random" && (
        <section className="panel">
          <div className="section-heading"><h2>Cấu hình câu hỏi ngẫu nhiên</h2><span>{randomTotal} câu</span></div>
          <div className="difficulty-summary">
            <div><span>Dễ</span><strong>{exam.randomConfig?.easy || 0}</strong></div>
            <div><span>Trung bình</span><strong>{exam.randomConfig?.medium || 0}</strong></div>
            <div><span>Khó</span><strong>{exam.randomConfig?.hard || 0}</strong></div>
          </div>
        </section>
      )}

      <section className="panel">
        <div className="section-heading">
          <div><h2>Danh sách câu hỏi</h2><p className="page-subtitle">Chỉ hiển thị nội dung và lựa chọn; không hiển thị đáp án đúng.</p></div>
          <span>{questions.length} câu</span>
        </div>
        {questions.length === 0 ? (
          <div className="empty-cell">Không có dữ liệu câu hỏi để hiển thị.</div>
        ) : (
          <div className="preview-question-list">
            {questions.map((question, index) => (
              <article className="preview-question" key={question._id}>
                <div className="question-number">Câu {index + 1}</div>
                <div className="preview-question-body">
                  <p>{question.content}</p>
                  <div className="question-meta">{question.difficulty} · {question.type === "multiple" ? "Nhiều đáp án" : "Một đáp án"}</div>
                  {question.options?.length > 0 && (
                    <ol className="preview-options" type="A">
                      {question.options.map((option) => <li key={option.id}>{option.content}</li>)}
                    </ol>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
