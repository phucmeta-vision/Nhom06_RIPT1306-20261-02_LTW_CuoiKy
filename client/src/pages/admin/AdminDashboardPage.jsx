import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import userApi from '../../services/userApi';
import useFetch from '../../hooks/useFetch';
import { fetchSubjects } from '../../features/subjectSlice';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';

const AdminDashboardPage = () => {
  const dispatch = useDispatch();
  const { summary: subjectSummary, loading: subjectLoading } = useSelector(
    (state) => state.subjects
  );

  const {
    data: userResponse,
    loading: userLoading,
    error: userError,
  } = useFetch(() => userApi.getUsers({ page: 1, limit: 5 }), []);

  useEffect(() => {
    dispatch(fetchSubjects({ page: 1, limit: 5 }));
  }, [dispatch]);

  const userSummary = useMemo(
    () =>
      userResponse?.data?.summary || {
        totalUsers: 0,
        activeUsers: 0,
        lockedUsers: 0,
        byRole: { Admin: 0, Lecturer: 0, Student: 0 },
      },
    [userResponse]
  );

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Bảng điều khiển Quản trị</h1>
          <p className="page-subtitle">
            Theo dõi tài khoản hệ thống, phân quyền và danh mục môn học
          </p>
        </div>
        <div className="page-actions">
          <Link to="/admin/subjects/new">
            <Button variant="primary">+ Thêm môn học</Button>
          </Link>
        </div>
      </div>

      <Alert type="error" message={userError} />

      {userLoading || subjectLoading ? (
        <Spinner label="Đang tải thống kê hệ thống..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              title="Tổng tài khoản"
              value={userSummary.totalUsers}
              subtitle={`${userSummary.activeUsers} hoạt động · ${userSummary.lockedUsers} đã khóa`}
              accent="primary"
            />
            <StatCard
              title="Giảng viên"
              value={userSummary.byRole?.Lecturer || 0}
              subtitle="Quản lý câu hỏi & đề thi"
              accent="info"
            />
            <StatCard
              title="Thí sinh"
              value={userSummary.byRole?.Student || 0}
              subtitle="Tham gia làm bài thi"
              accent="success"
            />
            <StatCard
              title="Môn học"
              value={subjectSummary.totalSubjects}
              subtitle={`${subjectSummary.activeSubjects} đang hoạt động · ${subjectSummary.inactiveSubjects} ngưng`}
              accent="warning"
            />
          </div>

          <div className="panel-grid">
            <article className="card">
              <h2>Quản lý tài khoản</h2>
              <p className="card-desc">
                Tìm kiếm người dùng, lọc theo vai trò Admin / Giảng viên / Thí sinh,
                tạo tài khoản giảng viên và khóa hoặc mở khóa tài khoản.
              </p>
              <Link to="/admin/users">
                <Button variant="secondary">Đi tới Quản lý tài khoản</Button>
              </Link>
            </article>

            <article className="card">
              <h2>Quản lý môn học</h2>
              <p className="card-desc">
                Thêm, chỉnh sửa, ẩn hoặc xóa môn học (chỉ xóa khi chưa gắn câu hỏi
                hoặc đề thi). Dữ liệu đồng bộ qua Redux Toolkit.
              </p>
              <Link to="/admin/subjects">
                <Button variant="secondary">Đi tới Quản lý môn học</Button>
              </Link>
            </article>
          </div>
        </>
      )}
    </section>
  );
};

export default AdminDashboardPage;
