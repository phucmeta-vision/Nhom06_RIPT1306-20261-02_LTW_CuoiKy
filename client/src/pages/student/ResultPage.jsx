// D13 – trang kết quả (đáp án chỉ lấy sau khi nộp)
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { attemptApi } from '../../services/attemptApi';
import './StudentExam.css';

export default function ResultPage() {
  const { attemptId } = useParams();
  const notice = useLocation().state?.notice;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    attemptApi.result(attemptId).then((d) => alive && setData(d)).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [attemptId]);

  if (error) return <p className="alert alert--error" role="alert">{error}</p>;
  if (!data) return <p className="state-msg">Đang tải kết quả…</p>;
  const { attempt, review, examTitle } = data;

  return (
    <section className="page">
      {notice && <p className="alert" role="status" style={{ background: '#fef3c7', color: '#92400e' }}>{notice}</p>}
      <div className="card result-head">
        <h1>{examTitle || 'Kết quả bài thi'}</h1>
        <p className="result-score">{attempt.score}<small>/10</small></p>
        <p className="muted">
          Đúng {attempt.correctCount}/{attempt.totalQuestions} câu
          {attempt.status === 'expired' && ' · Hết giờ'}
        </p>
        <Link className="btn" to="/student/history">Lịch sử thi</Link>
      </div>

      {review.map((q, i) => (
        <article key={q._id} className={`card review ${q.isCorrect ? 'is-right' : 'is-wrong'}`}>
          <p className="muted">Câu {i + 1} · {q.isCorrect ? 'Đúng' : 'Sai / chưa đủ'}</p>
          <h3>{q.content}</h3>
          <ul className="review__opts">
            {q.options.map((o) => {
              const right = q.correctAnswers.includes(o.id);
              const picked = q.selected.includes(o.id);
              return (
                <li key={o.id} className={`${right ? 'is-correct' : ''} ${picked && !right ? 'is-picked-wrong' : ''}`}>
                  {right ? '✔ ' : picked ? '✖ ' : '○ '}{o.text}{picked && ' (bạn chọn)'}
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </section>
  );
}
