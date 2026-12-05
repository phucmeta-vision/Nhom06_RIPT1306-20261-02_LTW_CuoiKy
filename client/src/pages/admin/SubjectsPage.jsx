import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSubjects,
  deleteSubject,
  clearSubjectError,
} from '../../features/subjectSlice';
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

const SUBJECT_STATUS_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngưng hoạt động' },
];

const SubjectsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, pagination, loading, submitting, error } = useSelector(
    (state) => state.subjects
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    dispatch(
      fetchSubjects({
        search: debouncedSearch,
        status: statusFilter,
        page,
        limit: 8,
      })
    );
  }, [dispatch, debouncedSearch, statusFilter, page]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const action = await dispatch(deleteSubject(deleteTarget._id));
    if (deleteSubject.fulfilled.match(action)) {
      setFeedback(`Đã xóa môn học "${deleteTarget.name}"`);
      setDeleteTarget(null);
      dispatch(
        fetchSubjects({
          search: debouncedSearch,
          status: statusFilter,
          page,
          limit: 8,
        })
      );
    } else {
      setDeleteTarget(null);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Quản lý môn học</h1>
          <p className="page-subtitle">
            Danh mục môn học dùng cho ngân hàng câu hỏi và tạo đề thi
          </p>
        </div>
        <div className="page-actions">
          <Button
            variant="primary"
            onClick={() => navigate('/admin/subjects/new')}
          >
            + Thêm môn học
          </Button>
        </div>
      </div>

      <Alert type="success" message={feedback} onClose={() => setFeedback('')} />
      <Alert
        type="error"
        message={error}
        onClose={() => dispatch(clearSubjectError())}
      />

      <div className="filter-bar card">
        <InputField
          name="search"
          label="Tìm kiếm môn học"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm theo mã môn, tên môn hoặc mô tả..."
        />
        <SelectField
          name="statusFilter"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          options={SUBJECT_STATUS_OPTIONS}
        />
      </div>

      <div className="card table-card">
        {loading ? (
          <Spinner label="Đang tải danh sách môn học..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="Chưa có môn học nào"
            description="Hãy thêm môn học mới để giảng viên có thể tạo câu hỏi và đề thi."
            action={
              <Button
                variant="primary"
                onClick={() => navigate('/admin/subjects/new')}
              >
                + Thêm môn học đầu tiên
              </Button>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Mã môn</th>
                    <th>Tên môn học</th>
                    <th>Mô tả</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((subject) => (
                    <tr key={subject._id}>
                      <td>
                        <code>{subject.code || '—'}</code>
                      </td>
                      <td>
                        <strong>{subject.name}</strong>
                      </td>
                      <td className="text-muted">
                        {subject.description || 'Chưa có mô tả'}
                      </td>
                      <td>
                        <Badge
                          variant={
                            subject.status === 'active' ? 'success' : 'neutral'
                          }
                        >
                          {subject.status === 'active'
                            ? 'Hoạt động'
                            : 'Ngưng hoạt động'}
                        </Badge>
                      </td>
                      <td className="text-right">
                        <div className="table-actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              navigate(`/admin/subjects/${subject._id}/edit`)
                            }
                          >
                            Sửa
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(subject)}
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
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xóa môn học"
        message={`Bạn có chắc muốn xóa môn học "${deleteTarget?.name}"? Hệ thống sẽ từ chối nếu môn học đang có câu hỏi hoặc đề thi liên kết.`}
        confirmText="Xóa môn học"
        variant="danger"
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
};

export default SubjectsPage;
