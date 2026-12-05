import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import subjectApi from '../../services/subjectApi';
import { createSubject, updateSubject } from '../../features/subjectSlice';
import InputField from '../../components/common/InputField';
import SelectField from '../../components/common/SelectField';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

const SubjectFormPage = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const nameRef = useRef(null);

  const { submitting } = useSelector((state) => state.subjects);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'active',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);

  useEffect(() => {
    let active = true;

    const loadSubject = async () => {
      if (!isEditMode) {
        nameRef.current?.focus();
        return;
      }

      setLoadingInitial(true);
      try {
        const res = await subjectApi.getSubjectById(id);
        const subject = res.data.subject;
        if (active && subject) {
          setFormData({
            code: subject.code || '',
            name: subject.name || '',
            description: subject.description || '',
            status: subject.status || 'active',
          });
        }
      } catch (err) {
        if (active) {
          setApiError(err.message || 'Không thể tải thông tin môn học');
        }
      } finally {
        if (active) {
          setLoadingInitial(false);
        }
      }
    };

    loadSubject();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Tên môn học phải có ít nhất 2 ký tự';
    }
    if (formData.code.trim().length > 20) {
      errors.code = 'Mã môn học không vượt quá 20 ký tự';
    }
    if (formData.description.trim().length > 500) {
      errors.description = 'Mô tả không vượt quá 500 ký tự';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      status: formData.status,
    };

    const action = isEditMode
      ? await dispatch(updateSubject({ id, payload }))
      : await dispatch(createSubject(payload));

    if (
      createSubject.fulfilled.match(action) ||
      updateSubject.fulfilled.match(action)
    ) {
      navigate('/admin/subjects', { replace: true });
    } else {
      const errPayload = action.payload;
      if (errPayload?.errors) {
        setFieldErrors((prev) => ({ ...prev, ...errPayload.errors }));
      }
      setApiError(errPayload?.message || 'Không thể lưu môn học');
    }
  };

  return (
    <section className="page-container page-container--narrow">
      <div className="page-header">
        <div>
          <h1>{isEditMode ? 'Chỉnh sửa môn học' : 'Thêm môn học mới'}</h1>
          <p className="page-subtitle">
            {isEditMode
              ? 'Cập nhật thông tin và trạng thái hiển thị của môn học'
              : 'Tạo môn học mới cho hệ thống ngân hàng câu hỏi và đề thi'}
          </p>
        </div>
        <Link to="/admin/subjects">
          <Button variant="secondary">Quay lại danh sách</Button>
        </Link>
      </div>

      <div className="card">
        <Alert type="error" message={apiError} onClose={() => setApiError('')} />

        {loadingInitial ? (
          <Spinner label="Đang tải thông tin môn học..." />
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <InputField
              name="code"
              label="Mã môn học"
              value={formData.code}
              onChange={handleChange}
              placeholder="VD: INT1434"
              helperText="Tùy chọn, tối đa 20 ký tự, tự động viết hoa"
              error={fieldErrors.code}
            />

            <InputField
              name="name"
              label="Tên môn học"
              inputRef={nameRef}
              value={formData.name}
              onChange={handleChange}
              placeholder="VD: Lập trình Web"
              error={fieldErrors.name}
              required
            />

            <InputField
              name="description"
              label="Mô tả"
              value={formData.description}
              onChange={handleChange}
              placeholder="Mô tả ngắn gọn nội dung môn học..."
              error={fieldErrors.description}
              multiline
              rows={4}
            />

            <SelectField
              name="status"
              label="Trạng thái"
              value={formData.status}
              onChange={handleChange}
              options={[
                { value: 'active', label: 'Hoạt động' },
                { value: 'inactive', label: 'Ngưng hoạt động' },
              ]}
              error={fieldErrors.status}
            />

            <div className="form-actions">
              <Button
                variant="secondary"
                onClick={() => navigate('/admin/subjects')}
                disabled={submitting}
              >
                Hủy
              </Button>
              <Button type="submit" variant="primary" loading={submitting}>
                {isEditMode ? 'Lưu cập nhật' : 'Tạo môn học'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default SubjectFormPage;
