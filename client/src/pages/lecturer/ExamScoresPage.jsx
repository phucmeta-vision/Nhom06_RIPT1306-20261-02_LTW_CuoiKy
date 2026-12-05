import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../../services/api";
import "./ExamPages.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleString("vi-VN") : "—";
}

export default function ExamScoresPage() {
  const { id } = useParams();
  const [scores, setScores] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [exam, setExam] = useState(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("score");
  const [order, setOrder] = useState("desc");
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [scoresError, setScoresError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setScoresError("");
    setAnalyticsError("");
    const [examResult, scoreResult, analyticsResult] = await Promise.allSettled([
      api.get(`/exams/${id}`),
      api.get(`/exams/${id}/scores`, { params: { page, limit: 20, sortBy, order } }),
      api.get(`/exams/${id}/analytics`),
    ]);

    if (examResult.status === "fulfilled") setExam(examResult.value.data.data);
    else setScoresError(getApiErrorMessage(examResult.reason));

    if (scoreResult.status === "fulfilled") {
      setScores(scoreResult.value.data.data || []);
      setPagination(scoreResult.value.data.pagination || { total: 0, totalPages: 1 });
    } else {
      setScores([]);
      setScoresError(getApiErrorMessage(scoreResult.reason));
    }

    if (analyticsResult.status === "fulfilled") setAnalytics(analyticsResult.value.data.data);
    else {
      setAnalytics(null);
      setAnalyticsError(getApiErrorMessage(analyticsResult.reason));
    }
    setLoading(false);
  }, [id, order, page, sortBy]);

  useEffect(() => { loadData(); }, [loadData]);

  function changeSort(value) {
    const [nextSort, nextOrder] = value.split(":");
    setSortBy(nextSort);
    setOrder(nextOrder);
    setPage(1);
  }

  return (
    <main className="exam-shell">
      <header className="exam-topbar">
        <div>
          <div className="eyebrow">PTIT EDU · KẾT QUẢ</div>
          <h1>Bảng điểm và thống kê</h1>
          <p className="page-subtitle">{exam ? `${exam.title} · ${exam.code}` : "Kết quả theo đề thi"}</p>
        </div>
        <div className="header-actions">
          <Link className="button button-secondary" to={`/lecturer/exams/${id}/preview`}>Xem đề</Link>
          <Link className="button button-secondary" to="/lecturer/exams">Danh sách đề</Link>
        </div>
      </header>

      {analyticsError && <div className="alert alert-warning">Chưa tải được thống kê: {analyticsError}</div>}
      {scoresError && <div className="alert alert-warning">Chưa tải được bảng điểm: {scoresError}</div>}

      <section className="stats-grid">
        <article className="panel stat-card"><span>Điểm trung bình</span><strong>{analytics ? Number(analytics.averageScore || 0).toFixed(2) : "—"}</strong><small>Theo Attempt.score</small></article>
        <article className="panel stat-card"><span>Lượt làm bài</span><strong>{analytics ? analytics.totalAttempts : pagination.total || 0}</strong><small>Tổng attempts đã ghi nhận</small></article>
        <article className="panel stat-card"><span>Điểm cao nhất</span><strong>{analytics ? Number(analytics.highestScore || 0).toFixed(2) : "—"}</strong><small>Trong các bài đã có điểm</small></article>
        <article className="panel stat-card"><span>Điểm thấp nhất</span><strong>{analytics ? Number(analytics.lowestScore || 0).toFixed(2) : "—"}</strong><small>Trong các bài đã có điểm</small></article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><h2>Phổ điểm</h2><p className="page-subtitle">Phân nhóm điểm do MongoDB Aggregation Pipeline tính toán.</p></div>
        </div>
        {analytics?.distribution?.length && analytics.totalAttempts > 0 ? (
          <div className="distribution-list">
            {analytics.distribution.map((bucket) => {
              const maxCount = Math.max(...analytics.distribution.map((item) => item.count), 1);
              return (
                <div className="distribution-row" key={bucket.range}>
                  <span>{bucket.range}</span>
                  <div className="distribution-track"><div className="distribution-fill" style={{ width: `${(bucket.count / maxCount) * 100}%` }} /></div>
                  <strong>{bucket.count}</strong>
                </div>
              );
            })}
          </div>
        ) : <div className="empty-cell">Chưa có dữ liệu phổ điểm.</div>}
      </section>

      <section className="panel">
        <div className="section-heading score-heading">
          <div><h2>Danh sách bài làm</h2><p className="page-subtitle">Dữ liệu được phân trang và sắp xếp tại server.</p></div>
          <select aria-label="Sắp xếp bảng điểm" value={`${sortBy}:${order}`} onChange={(event) => changeSort(event.target.value)}>
            <option value="score:desc">Điểm cao đến thấp</option>
            <option value="score:asc">Điểm thấp đến cao</option>
            <option value="submittedAt:desc">Nộp gần nhất</option>
            <option value="submittedAt:asc">Nộp cũ nhất</option>
            <option value="startedAt:desc">Bắt đầu gần nhất</option>
          </select>
        </div>
        <div className="table-scroll">
          <table className="exam-table">
            <thead><tr><th>Thí sinh</th><th>Điểm</th><th>Bắt đầu</th><th>Nộp bài</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="empty-cell">Đang tải kết quả…</td></tr> : scores.length === 0 ? <tr><td colSpan="5" className="empty-cell">Chưa có bài làm hoặc chưa kết nối được Attempt model từ TV4.</td></tr> : scores.map((attempt) => (
                <tr key={attempt.id}>
                  <td>{attempt.student ? <><strong>{attempt.student.name}</strong><br /><small>{attempt.student.email}</small></> : <code>{String(attempt.studentId || "—")}</code>}</td>
                  <td><strong>{attempt.score === null ? "—" : Number(attempt.score).toFixed(2)}</strong></td>
                  <td>{formatDate(attempt.startedAt)}</td>
                  <td>{formatDate(attempt.submittedAt)}</td>
                  <td>{attempt.status || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="table-footer">
          <span>{pagination.total || 0} lượt làm bài</span>
          <div className="pagination-controls">
            <button className="button button-small button-secondary" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)}>Trước</button>
            <span>Trang {page} / {Math.max(pagination.totalPages || 1, 1)}</span>
            <button className="button button-small button-secondary" disabled={page >= (pagination.totalPages || 1) || loading} onClick={() => setPage((value) => value + 1)}>Sau</button>
          </div>
        </footer>
      </section>
    </main>
  );
}
