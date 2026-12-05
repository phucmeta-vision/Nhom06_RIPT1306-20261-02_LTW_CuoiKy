import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../services/api';
import subjectApi from '../../services/subjectApi';
import useDebounce from '../../hooks/useDebounce';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import SelectField from '../../components/common/SelectField';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const DIFFICULTY_OPTIONS = [
  { value: '', label: 'Tất cả độ khó' },
  { value: 'easy', label: 'Dễ (easy)' },
  { value: 'medium', label: 'Trung bình (medium)' },
  { value: 'hard', label: 'Khó (hard)' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'Tất cả loại câu' },
  { value: 'single', label: 'Một đáp án (single)' },
  { value: 'multiple', label: 'Nhiều đáp án (multiple)' },
];

const QuestionListPage = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    subjectApi
      .getSubjects({ status: 'active', limit: 100 })
      .then((res) => setSubjects(res.data.items || []))
      .catch(() => {});
  }, []);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/questions', {
        params: {
          search: debouncedSearch || undefined,
          subjectId: subjectId || undefined,
          difficulty: difficulty || undefined,
          type: type || undefined,
          page,
          limit: 10,
        },
      });
      setQuestions(response.data.data || []);
      setPagination(
        response.data.pagination || { total: 0, page: 1, totalPages: 1 }
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, subjectId, difficulty, type, page]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await api.delete(`/questions/${deleteTarget._id}`);
      setFeedback('Đã xóa câu hỏi thành công');
      setDeleteTarget(null);
      await loadQuestions();
    } catch (err) {
      setError(getApiErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const subjectOptions = [
    { value: '', label: 'Tất cả môn học' },
    ...subjects.map((s) => ({
      value: s._id,
      label: s.code ? `${s.code} - ${s.name}` : s.name,
    })),
  ];

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Ngân hàng câu hỏi</h1>
          <p className="page-subtitle">
            Quản lý câu hỏi một đáp án / nhiều đáp án theo môn học và độ khó
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => navigate('/lecturer/questions/new')}
        >
          + Thêm câu hỏi
        </Button>
      </div>

      <Alert type="success" message={feedback} onClose={() => setFeedback('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="card question-filter-bar">
        <InputField
          name="search"
          label="Tìm kiếm"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm theo nội dung câu hỏi..."
        />
        <SelectField
          name="subjectId"
          label="Môn học"
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setPage(1);
          }}
          options={subjectOptions}
        />
        <SelectField
          name="difficulty"
          label="Độ khó"
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setPage(1);
          }}
          options={DIFFICULTY_OPTIONS}
        />
        <SelectField
          name="type"
          label="Loại câu"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          options={TYPE_OPTIONS}
        />
      </div>

      <div className="card table-card">
        {loading ? (
          <Spinner label="Đang tải ngân hàng câu hỏi..." />
        ) : questions.length === 0 ? (
          <EmptyState
            title="Chưa có câu hỏi nào"
            description="Hãy thêm câu hỏi vào ngân hàng để giảng viên có thể tạo đề thi."
            action={
              <Button
                variant="primary"
                onClick={() => navigate('/lecturer/questions/new')}
              >
                + Thêm câu hỏi đầu tiên
              </Button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nội dung</th>
                    <th>Môn học</th>
                    <th>Loại</th>
                    <th>Độ khó</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q._id}>
                      <td>
                        <strong>{q.content}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {(q.options || []).length} lựa chọn
                        </div>
                      </td>
                      <td>{q.subjectId?.name || '—'}</td>
                      <td>
                        <Badge variant={q.type === 'multiple' ? 'info' : 'neutral'}>
                          {q.type === 'multiple' ? 'Nhiều đáp án' : 'Một đáp án'}
                        </Badge>
                      </td>
                      <td>
                        <Badge
                          variant={
                            q.difficulty === 'hard'
                              ? 'danger'
                              : q.difficulty === 'medium'
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {q.difficulty}
                        </Badge>
                      </td>
                      <td className="text-right">
                        <div className="table-actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              navigate(`/lecturer/questions/${q._id}/edit`)
                            }
                          >
                            Sửa
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(q)}
                          >
                            Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagination.page || 1}
              totalPages={pagination.totalPages || 1}
              total={pagination.total || questions.length}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xóa câu hỏi"
        message={`Bạn có chắc muốn xóa câu hỏi "${deleteTarget?.content}"?`}
        confirmText="Xóa câu hỏi"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};

export default QuestionListPage;
