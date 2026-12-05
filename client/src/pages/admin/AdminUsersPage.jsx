import React, { useState, useEffect, useCallback } from 'react';
import userApi from '../../services/userApi';
import useDebounce from '../../hooks/useDebounce';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import SelectField from '../../components/common/SelectField';
import Badge from '../../components/common/Badge';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const ROLE_OPTIONS = [
  { value: '', label: 'Tất cả vai trò' },
  { value: 'Admin', label: 'Quản trị viên (Admin)' },
  { value: 'Lecturer', label: 'Giảng viên (Lecturer)' },
  { value: 'Student', label: 'Thí sinh (Student)' },
];

const FORM_ROLE_OPTIONS = ROLE_OPTIONS.filter((opt) => opt.value !== '');

const STATUS_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'locked', label: 'Đã khóa' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AdminUsersPage = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Lecturer',
    status: 'active',
  });
  const [formErrors, setFormErrors] = useState({});
  const [formErrorBanner, setFormErrorBanner] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userApi.getUsers({
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 8,
      });
      setUsers(res.data.items || []);
      setPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách tài khoản');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter, statusFilter, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormState({
      name: '',
      email: '',
      password: '',
      role: 'Lecturer',
      status: 'active',
    });
    setFormErrors({});
    setFormErrorBanner('');
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormState({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
    });
    setFormErrors({});
    setFormErrorBanner('');
    setModalOpen(true);
  };

  const validateModalForm = () => {
    const errors = {};
    if (!formState.name.trim() || formState.name.trim().length < 2) {
      errors.name = 'Họ và tên phải có ít nhất 2 ký tự';
    }
    if (!editingUser) {
      if (!formState.email.trim() || !EMAIL_REGEX.test(formState.email.trim())) {
        errors.email = 'Email không hợp lệ';
      }
      if (!formState.password || formState.password.length < 6) {
        errors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();
    if (!validateModalForm()) return;

    setSaving(true);
    setFormErrorBanner('');
    try {
      if (editingUser) {
        await userApi.updateUser(editingUser._id, {
          name: formState.name.trim(),
          role: formState.role,
          status: formState.status,
        });
        setFeedback('Cập nhật tài khoản thành công');
      } else {
        await userApi.createUser({
          name: formState.name.trim(),
          email: formState.email.trim(),
          password: formState.password,
          role: formState.role,
          status: formState.status,
        });
        setFeedback('Tạo tài khoản mới thành công');
      }
      setModalOpen(false);
      await loadUsers();
    } catch (err) {
      if (err.errors) {
        setFormErrors((prev) => ({ ...prev, ...err.errors }));
      }
      setFormErrorBanner(err.message || 'Không thể lưu tài khoản');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmTarget) return;
    const nextStatus = confirmTarget.status === 'active' ? 'locked' : 'active';
    setTogglingStatus(true);
    setError('');
    try {
      await userApi.updateUserStatus(confirmTarget._id, nextStatus);
      setFeedback(
        nextStatus === 'locked'
          ? `Đã khóa tài khoản ${confirmTarget.email}`
          : `Đã mở khóa tài khoản ${confirmTarget.email}`
      );
      setConfirmTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái tài khoản');
      setConfirmTarget(null);
    } finally {
      setTogglingStatus(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Quản lý tài khoản</h1>
          <p className="page-subtitle">
            Tìm kiếm, phân vai trò và kiểm soát trạng thái hoạt động người dùng
          </p>
        </div>
        <div className="page-actions">
          <Button variant="primary" onClick={openCreateModal}>
            + Tạo tài khoản
          </Button>
        </div>
      </div>

      <Alert type="success" message={feedback} onClose={() => setFeedback('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="filter-bar card">
        <InputField
          name="search"
          label="Tìm kiếm"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Tìm theo họ tên hoặc email..."
        />
        <SelectField
          name="roleFilter"
          label="Vai trò"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          options={ROLE_OPTIONS}
        />
        <SelectField
          name="statusFilter"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
        />
      </div>

      <div className="card table-card">
        {loading ? (
          <Spinner label="Đang tải danh sách tài khoản..." />
        ) : users.length === 0 ? (
          <EmptyState
            title="Không tìm thấy tài khoản phù hợp"
            description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc vai trò."
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Họ và tên</th>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isSelf = currentUser?._id === user._id;
                    return (
                      <tr key={user._id}>
                        <td>
                          <strong>{user.name}</strong>
                          {isSelf ? (
                            <span className="self-tag"> (Bạn)</span>
                          ) : null}
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <Badge
                            variant={
                              user.role === 'Admin'
                                ? 'warning'
                                : user.role === 'Lecturer'
                                  ? 'info'
                                  : 'neutral'
                            }
                          >
                            {user.role}
                          </Badge>
                        </td>
                        <td>
                          <Badge
                            variant={
                              user.status === 'active' ? 'success' : 'danger'
                            }
                          >
                            {user.status === 'active' ? 'Hoạt động' : 'Đã khóa'}
                          </Badge>
                        </td>
                        <td className="text-right">
                          <div className="table-actions">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openEditModal(user)}
                            >
                              Sửa
                            </Button>
                            <Button
                              variant={
                                user.status === 'active' ? 'danger' : 'primary'
                              }
                              size="sm"
                              disabled={isSelf}
                              onClick={() => setConfirmTarget(user)}
                            >
                              {user.status === 'active' ? 'Khóa' : 'Mở khóa'}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      <Modal
        isOpen={modalOpen}
        title={editingUser ? 'Cập nhật tài khoản' : 'Tạo tài khoản mới'}
        onClose={() => setModalOpen(false)}
      >
        <Alert
          type="error"
          message={formErrorBanner}
          onClose={() => setFormErrorBanner('')}
        />
        <form onSubmit={handleSaveUser} noValidate>
          <InputField
            name="name"
            label="Họ và tên"
            value={formState.name}
            onChange={(e) =>
              setFormState((prev) => ({ ...prev, name: e.target.value }))
            }
            error={formErrors.name}
            required
          />

          <InputField
            name="email"
            label="Email"
            type="email"
            value={formState.email}
            onChange={(e) =>
              setFormState((prev) => ({ ...prev, email: e.target.value }))
            }
            error={formErrors.email}
            disabled={Boolean(editingUser)}
            required={!editingUser}
          />

          {!editingUser ? (
            <InputField
              name="password"
              label="Mật khẩu"
              type="password"
              value={formState.password}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, password: e.target.value }))
              }
              error={formErrors.password}
              required
            />
          ) : null}

          <SelectField
            name="role"
            label="Vai trò"
            value={formState.role}
            onChange={(e) =>
              setFormState((prev) => ({ ...prev, role: e.target.value }))
            }
            options={FORM_ROLE_OPTIONS}
            error={formErrors.role}
            disabled={editingUser && currentUser?._id === editingUser._id}
          />

          <SelectField
            name="status"
            label="Trạng thái"
            value={formState.status}
            onChange={(e) =>
              setFormState((prev) => ({ ...prev, status: e.target.value }))
            }
            options={[
              { value: 'active', label: 'Đang hoạt động' },
              { value: 'locked', label: 'Đã khóa' },
            ]}
            error={formErrors.status}
            disabled={editingUser && currentUser?._id === editingUser._id}
          />

          <div className="modal-actions">
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingUser ? 'Lưu thay đổi' : 'Tạo tài khoản'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title={
          confirmTarget?.status === 'active'
            ? 'Xác nhận khóa tài khoản'
            : 'Xác nhận mở khóa tài khoản'
        }
        message={
          confirmTarget?.status === 'active'
            ? `Bạn có chắc muốn khóa tài khoản "${confirmTarget?.email}"? Người dùng này sẽ không thể đăng nhập.`
            : `Bạn có chắc muốn mở khóa tài khoản "${confirmTarget?.email}"?`
        }
        confirmText={confirmTarget?.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa'}
        variant={confirmTarget?.status === 'active' ? 'danger' : 'primary'}
        loading={togglingStatus}
        onConfirm={handleToggleStatus}
        onCancel={() => setConfirmTarget(null)}
      />
    </section>
  );
};

export default AdminUsersPage;
