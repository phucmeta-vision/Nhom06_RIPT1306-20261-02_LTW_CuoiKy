import React, { useEffect, useState } from "react";
import axios from "axios";

function QuestionForm({ initialData, onSuccess }) {
    const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    subjectId: "",
    createdBy: "6b0f0f46a140704f9a00f62d",
    content: "",
    type: "single",
    difficulty: "easy",
    options: [
        { id: "A", content: "" },
        { id: "B", content: "" },
        { id: "C", content: "" },
        { id: "D", content: "" },
    ],
    correctAnswers: [],
    });
    useEffect(() => {
      if (initialData) {
        setFormData((prev) => ({
            ...prev,
            subjectId: initialData.subjectId?._id || initialData.subjectId || "",
            content: initialData.content || "",
            type: initialData.type || "single",
            difficulty: initialData.difficulty || "easy",
            options: initialData.options?.map((option) => ({
                id: option.id,
                content: option.content,
            })) || [
                { id: "A", content: "" },
                { id: "B", content: "" },
                { id: "C", content: "" },
                { id: "D", content: "" },
            ],
            correctAnswers: initialData.correctAnswers || [],
            }));
        }
        }, [initialData]);
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOptionChange = (index, value) => {
    setFormData((prev) => ({
        ...prev,
        options: prev.options.map((option, i) =>
        i === index ? { ...option, content: value } : option
        ),
    }));
    };

    const handleCorrectAnswerChange = (optionId) => {
        setFormData((prev) => {
            if (prev.type === "single") {
            return {
                ...prev,
                correctAnswers: [optionId],
            };
            }

            const alreadySelected = prev.correctAnswers.includes(optionId);

            return {
            ...prev,
            correctAnswers: alreadySelected
                ? prev.correctAnswers.filter((id) => id !== optionId)
                : [...prev.correctAnswers, optionId],
            };
        });
        };
          const handleAddOption = () => {
            setFormData((prev) => {
              const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
              const nextId = [...alphabet].find(
                (letter) => !prev.options.some((option) => option.id === letter)
              );

              if (!nextId) {
                setMessage("Không thể thêm quá 26 lựa chọn.");
                return prev;
              }

              return {
                ...prev,
                options: [...prev.options, { id: nextId, content: "" }],
              };
            });
          };

          const handleRemoveOption = (optionId) => {
            setFormData((prev) => {
              if (prev.options.length <= 2) {
                setMessage("Câu hỏi phải có ít nhất 2 lựa chọn.");
                return prev;
              }

              return {
                ...prev,
                options: prev.options.filter((option) => option.id !== optionId),
                correctAnswers: prev.correctAnswers.filter((id) => id !== optionId),
              };
            });
          };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (formData.options.some((option) => !option.content.trim())) {
      setMessage("Vui lòng nhập nội dung cho tất cả lựa chọn.");
      return;
    }

    if (formData.correctAnswers.length === 0) {
        setMessage("Vui lòng chọn ít nhất một đáp án đúng.");
        return;
    }

    try {
        if (initialData) {
        // Cập nhật câu hỏi đang sửa
        await axios.put(
            `http://localhost:5000/api/questions/${initialData._id}`,
            formData
        );
        } else {
        // Thêm câu hỏi mới
        await axios.post(
            "http://localhost:5000/api/questions",
            formData
        );
        }

        setMessage(
        initialData
            ? "Cập nhật câu hỏi thành công!"
            : "Thêm câu hỏi thành công!"
        );

        if (onSuccess) onSuccess();
    } catch (error) {
        console.error("Lỗi khi lưu câu hỏi:", error);
        setMessage(
        error.response?.data?.message ||
            "Không thể lưu câu hỏi. Vui lòng thử lại."
        );
    }
    };

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <h2>{initialData ? "Sửa câu hỏi" : "Thêm câu hỏi"}</h2>
      {message && <p>{message}</p>}

      <label htmlFor="subjectId">Môn học</label>
      <select
        id="subjectId"
        name="subjectId"
        value={formData.subjectId}
        onChange={handleChange}
        required
      >
        <option value="">-- Chọn môn học --</option>
        <option value="6b0f0f47a140704f9a00f630">
          Lập trình Web
        </option>
      </select>

      <label htmlFor="content">Nội dung câu hỏi</label>
      <textarea
        id="content"
        name="content"
        value={formData.content}
        onChange={handleChange}
        placeholder="Nhập nội dung câu hỏi..."
        required
      />

      <label htmlFor="type">Loại câu hỏi</label>
      <select
        id="type"
        name="type"
        value={formData.type}
        onChange={(event) => {
            const value = event.target.value;

            setFormData((prev) => ({
            ...prev,
            type: value,
            correctAnswers: [],
            }));
        }}
      >
        <option value="single">Một đáp án</option>
        <option value="multiple">Nhiều đáp án</option>
      </select>

      <label htmlFor="difficulty">Độ khó</label>
      <select
        id="difficulty"
        name="difficulty"
        value={formData.difficulty}
        onChange={handleChange}
      >
        <option value="easy">Dễ</option>
        <option value="medium">Trung bình</option>
        <option value="hard">Khó</option>
      </select>

      <div className="question-options">
        <h3>Các lựa chọn</h3>

        {formData.options.map((option, index) => (
          <div key={option.id}>
            <label htmlFor={`option-${option.id}`}>
              Đáp án {option.id}
            </label>

            <input
              id={`option-${option.id}`}
              type="text"
              value={option.content}
              onChange={(event) =>
                handleOptionChange(index, event.target.value)
              }
              placeholder={`Nhập nội dung đáp án ${option.id}`}
              required
            />

            <label>
              <input
                type={formData.type === "single" ? "radio" : "checkbox"}
                name="correctAnswer"
                checked={formData.correctAnswers.includes(option.id)}
                onChange={() => handleCorrectAnswerChange(option.id)}
              />
              Đáp án đúng
            </label>

            {formData.options.length > 2 && (
              <button
                type="button"
                onClick={() => handleRemoveOption(option.id)}
              >
                Xóa lựa chọn
              </button>
            )}
          </div>
        ))}

        <button type="button" onClick={handleAddOption}>
          + Thêm lựa chọn
        </button>
      </div>

      <button type="submit">Kiểm tra dữ liệu</button>
    </form>
  );
}

export default QuestionForm;