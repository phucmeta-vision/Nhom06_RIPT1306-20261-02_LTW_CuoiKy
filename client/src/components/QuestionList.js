import React, { useEffect, useState } from "react";
import axios from "axios";

function QuestionList() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/questions"
        );

        if (response.data.success) {
          setQuestions(response.data.data);
        }
      } catch (error) {
        setError("Không thể tải danh sách câu hỏi!");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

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
                <td>{index + 1}</td>
                <td>{question.content}</td>
                <td>{question.subjectId}</td>
                <td>{getTypeLabel(question.type)}</td>
                <td>{getDifficultyLabel(question.difficulty)}</td>
                <td>
                  <button className="btn-edit">Sửa</button>
                  <button className="btn-delete">Xóa</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Chưa có câu hỏi nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default QuestionList;