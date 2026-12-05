// D13 – lịch sử thi
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { attemptApi } from '../../services/attemptApi';
import './StudentExam.css';

const STATUS = { 'in-progress': 'Đang làm', submitted: 'Đã nộp', expired: 'Hết giờ' };
const fmt = (d) => (d ? new Date(d).toLocaleString('vi-VN') : '—');

export default function AttemptHistoryPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    attemptApi.mine().then((r) => alive && setRows(r)).catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);

  if (error) return <p className="alert alert--error" role="alert">{error}</p>;
  if (!rows) return <p className="state-msg">Đang tải lịch sử…</p>;

  return (
    <section className="page">
      <h1>Lịch sử thi</h1>
      {!rows.length && <p className="state-msg">Bạn chưa có lần thi nào.</p>}
      {!!rows.length && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Kỳ thi</th><th>Bắt đầu</th><th>Trạng thái</th><th>Điểm</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._id}>
                  <td>{r.exam?.title || '—'}</td>
                  <td>{fmt(r.startedAt)}</td>
                  <td>{STATUS[r.status]}</td>
                  <td>{r.status === 'in-progress' ? '—' : r.score}</td>
                  <td>
                    <Link to={r.status === 'in-progress' ? `/student/attempts/${r._id}` : `/student/attempts/${r._id}/result`}>
                      {r.status === 'in-progress' ? 'Tiếp tục' : 'Xem'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
