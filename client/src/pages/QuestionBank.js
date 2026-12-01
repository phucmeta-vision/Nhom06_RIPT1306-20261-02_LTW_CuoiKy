import React from "react";
import QuestionList from "../components/QuestionList";
import QuestionFilter from "../components/QuestionFilter";

function QuestionBank() {
  return (
    <div className="question-bank">
      <div className="page-header">
        <h1>Ngân hàng câu hỏi</h1>
        <p>Quản lý, tìm kiếm và tổ chức câu hỏi</p>
      </div>

      <div className="question-actions">
        <button className="btn-add">
          + Thêm câu hỏi
        </button>
      </div>

      <QuestionFilter />

      <QuestionList />
    </div>
  );
}

export default QuestionBank;