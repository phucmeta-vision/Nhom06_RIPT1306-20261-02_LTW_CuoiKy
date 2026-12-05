import React, { useEffect, useState } from "react";
import axios from "axios";

function QuestionList({
  keyword,
  difficulty,
  type,
  onEdit,
  onDeleteSuccess,
  refreshToken,
}) {
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalQuestions: 0,
    limit: 2,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          "http://localhost:5000/api/questions/pagination",
          {
            params: {
              page: pagination.currentPage,
              limit: pagination.limit,
              keyword,
              difficulty,
              type,
            },
          }
        );

        if (response.data.success) {
          const newPagination = response.data.pagination;

          setQuestions(response.data.data);
          setPagination((prev) => ({
            ...newPagination,
            currentPage: Math.min(
              prev.currentPage,
              Math.max(newPagination.totalPages, 1)
            ),
          }));
        }
      } catch (error) {
        setError("Không thể tải danh sách câu hỏi!");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [
    keyword,
    difficulty,
    type,
    pagination.currentPage,
    pagination.limit,
    refreshToken,
  ]);

  // Khi bộ lọc thay đổi, quay về trang đầu tiên
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  }, [keyword, difficulty, type]);

  const getTypeLabel = (type) => {
    return type === "single" ? "Một đáp án" : "Nhiều đáp án";
  };

  const getDifficultyLabel = (difficulty) => {
    const labels = {
      easy: "Dễ",
      medium: "Trung bình",
      hard: "Khó",
    };

    return labels[difficulty] || difficulty;
  };

  if (loading) {
    return <p>Đang tải danh sách câu hỏi...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="question-list">
      <table>
        <thead>
          <tr>
            <th>STT</th>
            <th>Nội dung câu hỏi</th>
            <th>Môn học</th>
            <th>Loại câu hỏi</th>
            <th>Độ khó</th>
            <th>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {questions.length > 0 ? (
            questions.map((question, index) => (
              <tr key={question._id}>
                <td>
                  {(pagination.currentPage - 1) * pagination.limit +
                    index +
                    1}
                </td>
                <td>{question.content}</td>
                <td>{question.subjectId?.name || "Chưa có môn học"}</td>
                <td>{getTypeLabel(question.type)}</td>
                <td>{getDifficultyLabel(question.difficulty)}</td>
                <td>
                  <button
                    className="btn-edit"
                    onClick={() => onEdit(question)}
                  >
                    Sửa
                  </button>
                  <button
                    className="btn-delete"
                    onClick={async () => {
                      const confirmed = window.confirm(
                        "Bạn có chắc chắn muốn xóa câu hỏi này không?"
                      );

                      if (!confirmed) return;

                      try {
                        await axios.delete(
                          `http://localhost:5000/api/questions/${question._id}`
                        );

                        onDeleteSuccess();
                      } catch (error) {
                        console.error("Lỗi khi xóa câu hỏi:", error);
                        alert(
                          error.response?.data?.message ||
                            "Không thể xóa câu hỏi. Vui lòng thử lại."
                        );
                      }
                    }}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Không tìm thấy câu hỏi phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button
          disabled={pagination.currentPage <= 1}
          onClick={() =>
            setPagination((prev) => ({
              ...prev,
              currentPage: prev.currentPage - 1,
            }))
          }
        >
          Trang trước
        </button>

        <span>
          Trang {pagination.currentPage} / {pagination.totalPages}
          {" — "}
          Tổng {pagination.totalQuestions} câu hỏi
        </span>

        <button
          disabled={pagination.currentPage >= pagination.totalPages}
          onClick={() =>
            setPagination((prev) => ({
              ...prev,
              currentPage: prev.currentPage + 1,
            }))
          }
        >
          Trang sau
        </button>
      </div>
    </div>
  );
}

export default QuestionList;