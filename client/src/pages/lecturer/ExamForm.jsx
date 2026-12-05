import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../../services/api";
import subjectApi from "../../services/subjectApi";
import "./ExamPages.css";

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function toLocalInput(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function defaultForm() {
  const now = new Date();
  const openAt = new Date(now.getTime() + 60 * 60 * 1000);
  const closeAt = new Date(openAt.getTime() + 2 * 60 * 60 * 1000);
  return {
    title: "",
    subjectId: "",
    duration: 60,
    openAt: toLocalInput(openAt),
    closeAt: toLocalInput(closeAt),
    maxAttempts: 1,
    status: "draft",
    selectionMode: "manual",
    questionIds: [],
    randomConfig: { easy: 0, medium: 0, hard: 0 },
  };
}

export default function ExamForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(defaultForm);
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [questionKeyword, setQuestionKeyword] = useState("");
  const [loading, setLoading] = useState(editing);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    subjectApi
      .getSubjects({ status: "active", limit: 100 })
      .then((res) => {
        if (!active) return;
        const list = res.data?.items || [];
        setSubjects(list);
        if (!editing && list.length > 0) {
          setForm((current) =>
            current.subjectId ? current : { ...current, subjectId: list[0]._id }
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [editing]);

  useEffect(() => {
    if (!editing) return;
    let active = true;
    api.get(`/exams/${id}`)
      .then(({ data }) => {
        if (!active) return;
        const exam = data.data;
        setForm({
          title: exam.title || "",
          subjectId: String(exam.subjectId?._id || exam.subjectId || ""),
          duration: exam.duration,
          openAt: toLocalInput(exam.openAt),
          closeAt: toLocalInput(exam.closeAt),
          maxAttempts: exam.maxAttempts,
          status: exam.status,
          selectionMode: exam.selectionMode || "manual",
          questionIds: (exam.questionIds || []).map((question) => String(question?._id || question)),
          randomConfig: {
            easy: exam.randomConfig?.easy || 0,
            medium: exam.randomConfig?.medium || 0,
            hard: exam.randomConfig?.hard || 0,
          },
        });
      })
      .catch((requestError) => setError(getApiErrorMessage(requestError)))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id]);

  useEffect(() => {
    if (!OBJECT_ID_PATTERN.test(form.subjectId)) {
      setQuestions([]);
      return undefined;
    }
    let active = true;
    setQuestionsLoading(true);
    api.get("/exams/available-questions", { params: { subjectId: form.subjectId } })
      .then(({ data }) => { if (active) setQuestions(data.data || []); })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setQuestionsLoading(false); });
    return () => { active = false; };
  }, [form.subjectId]);

  const filteredQuestions = useMemo(() => {
    const keyword = questionKeyword.trim().toLowerCase();
    if (!keyword) return questions;
    return questions.filter((question) => question.content?.toLowerCase().includes(keyword));
  }, [questionKeyword, questions]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleQuestion(questionId) {
    setForm((current) => ({
      ...current,
      questionIds: current.questionIds.includes(questionId)
        ? current.questionIds.filter((idValue) => idValue !== questionId)
        : [...current.questionIds, questionId],
    }));
  }

  function updateRandomCount(difficulty, value) {
    setForm((current) => ({
      ...current,
      randomConfig: { ...current.randomConfig, [difficulty]: value },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!OBJECT_ID_PATTERN.test(form.subjectId)) {
      setError("subjectId phải là ObjectId 24 ký tự của môn học.");
      return;
    }
    if (new Date(form.openAt) >= new Date(form.closeAt)) {
      setError("Thời gian đóng đề phải sau thời gian mở đề.");
      return;
    }
    if (form.selectionMode === "manual" && form.questionIds.length === 0) {
      setError("Hãy chọn ít nhất một câu hỏi cho đề thủ công.");
      return;
    }
    const randomTotal = Object.values(form.randomConfig).reduce((total, count) => total + Number(count || 0), 0);
    if (form.selectionMode === "random" && randomTotal < 1) {
      setError("Cấu hình random phải có ít nhất một câu hỏi.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      subjectId: form.subjectId.trim(),
      duration: Number(form.duration),
      openAt: new Date(form.openAt).toISOString(),
      closeAt: new Date(form.closeAt).toISOString(),
      maxAttempts: Number(form.maxAttempts),
      status: form.status,
      selectionMode: form.selectionMode,
      ...(form.selectionMode === "manual"
        ? { questionIds: form.questionIds }
        : { randomConfig: Object.fromEntries(Object.entries(form.randomConfig).map(([key, value]) => [key, Number(value || 0)])) }),
    };

    setSaving(true);
    try {
      const response = editing
        ? await api.put(`/exams/${id}`, payload)
        : await api.post("/exams", payload);
      navigate(`/lecturer/exams/${response.data.data._id}/preview`);
    } catch (requestError) {
      const serverMessage = requestError?.response?.data?.details?.insufficient;
      if (serverMessage) {
        setError(serverMessage.map((item) => `${item.difficulty}: cần ${item.requested}, hiện có ${item.available}`).join("; "));
      } else {
        setError(getApiErrorMessage(requestError));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="exam-shell"><div className="panel empty-cell">Đang tải đề thi…</div></main>;

  return (
    <main className="exam-shell exam-shell-narrow">
      <header className="exam-topbar">
        <div>
          <div className="eyebrow">PTIT EDU · GIẢNG VIÊN</div>
          <h1>{editing ? "Chỉnh sửa đề thi" : "Tạo đề thi mới"}</h1>
          <p className="page-subtitle">Cấu hình thông tin, thời gian và nguồn câu hỏi của đề.</p>
        </div>
        <Link className="button button-secondary" to="/lecturer/exams">Quay lại</Link>
      </header>

      {error && <div className="alert alert--error">{error}</div>}

      <form className="panel exam-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <h2>Thông tin đề thi</h2>
          <div className="form-grid">
            <label className="form-field form-field-full">
              <span>Tên đề thi *</span>
              <input required maxLength="200" value={form.title} onChange={(event) => updateField("title", event.target.value)} placeholder="Ví dụ: Kiểm tra giữa kỳ môn Cơ sở dữ liệu" />
            </label>
            <label className="form-field form-field-full">
              <span>Môn học *</span>
              <select
                required
                value={form.subjectId}
                onChange={(event) => {
                  updateField("subjectId", event.target.value);
                  updateField("questionIds", []);
                }}
              >
                <option value="">-- Chọn môn học --</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.code ? `${s.code} - ${s.name}` : s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Thời lượng (phút) *</span>
              <input type="number" min="1" step="1" required value={form.duration} onChange={(event) => updateField("duration", event.target.value)} />
            </label>
            <label className="form-field">
              <span>Số lần thi tối đa *</span>
              <input type="number" min="1" step="1" required value={form.maxAttempts} onChange={(event) => updateField("maxAttempts", event.target.value)} />
            </label>
            <label className="form-field">
              <span>Mở đề *</span>
              <input type="datetime-local" required value={form.openAt} onChange={(event) => updateField("openAt", event.target.value)} />
            </label>
            <label className="form-field">
              <span>Đóng đề *</span>
              <input type="datetime-local" required value={form.closeAt} onChange={(event) => updateField("closeAt", event.target.value)} />
            </label>
            <label className="form-field">
              <span>Trạng thái</span>
              <select value={form.status} onChange={(event) => updateField("status", event.target.value)}>
                <option value="draft">Nháp</option>
                <option value="published">Phát hành theo lịch</option>
                <option value="closed">Đóng đề</option>
              </select>
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>Nguồn câu hỏi</h2>
          <div className="segmented-choice">
            <label className={form.selectionMode === "manual" ? "choice-active" : ""}>
              <input type="radio" name="selectionMode" value="manual" checked={form.selectionMode === "manual"} onChange={() => updateField("selectionMode", "manual")} />
              <span><strong>Chọn thủ công</strong><small>Giảng viên chỉ định từng câu hỏi.</small></span>
            </label>
            <label className={form.selectionMode === "random" ? "choice-active" : ""}>
              <input type="radio" name="selectionMode" value="random" checked={form.selectionMode === "random"} onChange={() => updateField("selectionMode", "random")} />
              <span><strong>Bốc ngẫu nhiên</strong><small>Chọn số lượng theo từng mức độ.</small></span>
            </label>
          </div>

          {form.selectionMode === "manual" ? (
            <div className="question-picker">
              <div className="picker-heading">
                <div><strong>Ngân hàng câu hỏi</strong><small>{form.questionIds.length} câu đã chọn</small></div>
                <input value={questionKeyword} onChange={(event) => setQuestionKeyword(event.target.value)} placeholder="Tìm nội dung câu hỏi…" aria-label="Tìm câu hỏi" />
              </div>
              {!OBJECT_ID_PATTERN.test(form.subjectId) ? (
                <div className="inline-hint">Nhập Subject ID hợp lệ để tải danh sách câu hỏi.</div>
              ) : questionsLoading ? (
                <div className="inline-hint">Đang tải câu hỏi…</div>
              ) : filteredQuestions.length === 0 ? (
                <div className="inline-hint">Không có câu hỏi phù hợp với môn học này.</div>
              ) : (
                <div className="question-list">
                  {filteredQuestions.map((question) => (
                    <label className="question-option" key={question._id}>
                      <input type="checkbox" checked={form.questionIds.includes(question._id)} onChange={() => toggleQuestion(question._id)} />
                      <span className="question-option-content">
                        <span>{question.content}</span>
                        <small>{question.difficulty} · {question.type} · {question.options?.length || 0} lựa chọn</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="random-config-grid">
              {[
                ["easy", "Dễ"],
                ["medium", "Trung bình"],
                ["hard", "Khó"],
              ].map(([key, label]) => (
                <label className="form-field" key={key}>
                  <span>{label}</span>
                  <input type="number" min="0" step="1" value={form.randomConfig[key]} onChange={(event) => updateRandomCount(key, event.target.value)} />
                </label>
              ))}
              <div className="random-total"><span>Tổng số câu</span><strong>{Object.values(form.randomConfig).reduce((total, value) => total + Number(value || 0), 0)}</strong></div>
              <p className="form-help form-field-full">Server sẽ kiểm tra số câu thực tế trong Question theo đúng subjectId và difficulty trước khi lưu đề. Nếu thiếu câu, API trả về số lượng cần/có theo từng mức.</p>
            </div>
          )}
        </section>

        <footer className="form-actions">
          <Link className="button button-secondary" to="/lecturer/exams">Hủy</Link>
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo đề thi"}
          </button>
        </footer>
      </form>
    </main>
  );
}
