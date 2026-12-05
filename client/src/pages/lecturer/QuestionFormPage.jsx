import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../services/api';
import subjectApi from '../../services/subjectApi';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import SelectField from '../../components/common/SelectField';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';

const DEFAULT_OPTIONS = [
  { id: 'A', content: '' },
  { id: 'B', content: '' },
  { id: 'C', content: '' },
  { id: 'D', content: '' },
];

const OPTION_IDS = ['A', 'B', 'C', 'D', 'E', 'F'];

const QuestionFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState({
    subjectId: '',
    content: '',
    type: 'single',
    difficulty: 'easy',
    options: DEFAULT_OPTIONS,
    correctAnswers: ['A'],
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    subjectApi
      .getSubjects({ status: 'active', limit: 100 })
      .then((res) => {
        const list = res.data.items || [];
        setSubjects(list);
        if (!isEdit && list.length > 0) {
          setFormData((prev) => ({
            ...prev,
            subjectId: prev.subjectId || list[0]._id,
          }));
        }
      })
      .catch(() => {});
  }, [isEdit]);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    api
      .get(`/questions/${id}`)
      .then((res) => {
        const q = res.data.data;
        setFormData({
          subjectId: q.subjectId?._id || q.subjectId || '',
          content: q.content || '',
          type: q.type || 'single',
          difficulty: q.difficulty || 'easy',
          options: q.options?.length ? q.options : DEFAULT_OPTIONS,
          correctAnswers: q.correctAnswers?.length ? q.correctAnswers : [],
        });
      })
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleOptionChange = (index, value) => {
    setFormData((prev) => {
      const nextOptions = prev.options.map((opt, idx) =>
        idx === index ? { ...opt, content: value } : opt
      );
      return { ...prev, options: nextOptions };
    });
  };

  const addOption = () => {
    setFormData((prev) => {
      if (prev.options.length >= OPTION_IDS.length) return prev;
      const nextId = OPTION_IDS[prev.options.length];
      return {
        ...prev,
        options: [...prev.options, { id: nextId, content: '' }],
      };
    });
  };

  const removeOption = (index) => {
    setFormData((prev) => {
      if (prev.options.length <= 2) return prev;
      const removedId = prev.options[index].id;
      const nextOptions = prev.options.filter((_, idx) => idx !== index);
      return {
        ...prev,
        options: nextOptions,
        correctAnswers: prev.correctAnswers.filter((ans) => ans !== removedId),
      };
    });
  };

  const toggleCorrect = (optId) => {
    setFormData((prev) => {
      if (prev.type === 'single') {
        return { ...prev, correctAnswers: [optId] };
      }
      const exists = prev.correctAnswers.includes(optId);
      const next = exists
        ? prev.correctAnswers.filter((x) => x !== optId)
        : [...prev.correctAnswers, optId];
      return { ...prev, correctAnswers: next };
    });
  };

  const handleTypeChange = (nextType) => {
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      correctAnswers:
        nextType === 'single' && prev.correctAnswers.length > 1
          ? [prev.correctAnswers[0]]
          : prev.correctAnswers,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!formData.subjectId) {
      return setError('Vui lòng chọn môn học');
    }
    if (!formData.content.trim()) {
      return setError('Nội dung câu hỏi không được để trống');
    }
    if (formData.options.some((o) => !o.content.trim())) {
      return setError('Vui lòng nhập đầy đủ nội dung cho các lựa chọn');
    }
    if (formData.correctAnswers.length === 0) {
      return setError('Vui lòng chọn ít nhất 1 đáp án đúng');
    }

    setSaving(true);
    try {
      const payload = {
        subjectId: formData.subjectId,
        content: formData.content.trim(),
        type: formData.type,
        difficulty: formData.difficulty,
        options: formData.options.map((o) => ({
          id: o.id,
          content: o.content.trim(),
        })),
        correctAnswers: formData.correctAnswers,
      };
      if (isEdit) {
        await api.put(`/questions/${id}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      navigate('/lecturer/questions', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const subjectOptions = subjects.map((s) => ({
    value: s._id,
    label: s.code ? `${s.code} - ${s.name}` : s.name,
  }));

  return (
    <section className="page-container page-container--narrow">
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}</h1>
          <p className="page-subtitle">
            Thiết lập nội dung, đáp án và độ khó cho ngân hàng câu hỏi
          </p>
        </div>
        <Link to="/lecturer/questions">
          <Button variant="secondary">Quay lại</Button>
        </Link>
      </div>

      <div className="card">
        <Alert type="error" message={error} onClose={() => setError('')} />
        {loading ? (
          <Spinner label="Đang tải câu hỏi..." />
        ) : (
          <form onSubmit={handleSubmit}>
            <SelectField
              name="subjectId"
              label="Môn học"
              value={formData.subjectId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, subjectId: e.target.value }))
              }
              options={
                subjectOptions.length
                  ? subjectOptions
                  : [{ value: '', label: 'Chưa có môn học hoạt động' }]
              }
              required
            />

            <InputField
              name="content"
              label="Nội dung câu hỏi"
              value={formData.content}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, content: e.target.value }))
              }
              multiline
              rows={3}
              required
            />

            <div className="two-columns">
              <SelectField
                name="type"
                label="Loại câu hỏi"
                value={formData.type}
                onChange={(e) => handleTypeChange(e.target.value)}
                options={[
                  { value: 'single', label: 'Một đáp án đúng' },
                  { value: 'multiple', label: 'Nhiều đáp án đúng' },
                ]}
              />
              <SelectField
                name="difficulty"
                label="Độ khó"
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, difficulty: e.target.value }))
                }
                options={[
                  { value: 'easy', label: 'Dễ (easy)' },
                  { value: 'medium', label: 'Trung bình (medium)' },
                  { value: 'hard', label: 'Khó (hard)' },
                ]}
              />
            </div>

            <div className="form-group">
              <div className="option-editor-header">
                <span className="form-label">Các lựa chọn & Đáp án đúng *</span>
                {formData.options.length < OPTION_IDS.length ? (
                  <Button variant="secondary" size="sm" onClick={addOption}>
                    + Thêm lựa chọn
                  </Button>
                ) : null}
              </div>

              <div className="option-editor-list">
                {formData.options.map((opt, idx) => {
                  const checked = formData.correctAnswers.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      className={`option-editor-row ${checked ? 'option-editor-row--correct' : ''}`}
                    >
                      <label className="option-editor-check" title="Đánh dấu là đáp án đúng">
                        <input
                          type={formData.type === 'single' ? 'radio' : 'checkbox'}
                          name="correctAnswers"
                          checked={checked}
                          onChange={() => toggleCorrect(opt.id)}
                          aria-label={`Chọn đáp án ${opt.id}`}
                        />
                        <span className="option-editor-letter">{opt.id}</span>
                      </label>
                      <input
                        type="text"
                        className="form-control option-editor-input"
                        value={opt.content}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Nhập nội dung đáp án ${opt.id}...`}
                      />
                      {formData.options.length > 2 ? (
                        <Button
                          variant="danger"
                          size="sm"
                          className="option-editor-remove"
                          onClick={() => removeOption(idx)}
                        >
                          Xóa
                        </Button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-actions">
              <Button
                variant="secondary"
                onClick={() => navigate('/lecturer/questions')}
                disabled={saving}
              >
                Hủy
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {isEdit ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default QuestionFormPage;
