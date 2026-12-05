import React, { useState } from "react";
import QuestionList from "../components/QuestionList";
import QuestionFilter from "../components/QuestionFilter";
import QuestionForm from "../components/QuestionForm";

function QuestionBank() {
  const [keyword, setKeyword] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [type, setType] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [listVersion, setListVersion] = useState(0);

  return (
    <div className="question-bank">
      <div className="page-header">
        <h1>Ngân hàng câu hỏi</h1>
        <p>Quản lý, tìm kiếm và tổ chức câu hỏi</p>
      </div>

      <div className="question-actions">
        <button
          className="btn-add"
          onClick={() => {
            setEditingQuestion(null);
            setShowForm(true);
          }}
        >
          + Thêm câu hỏi
        </button>
      </div>

      {showForm && (
        <QuestionForm
          initialData={editingQuestion}
          onSuccess={() => {
            setShowForm(false);
            setEditingQuestion(null);
            setListVersion((version) => version + 1);
          }}
        />
      )}

      <QuestionFilter
        keyword={keyword}
        setKeyword={setKeyword}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        type={type}
        setType={setType}
      />

      <QuestionList
        refreshToken={listVersion}
        keyword={keyword}
        difficulty={difficulty}
        type={type}
        onEdit={(question) => {
          setEditingQuestion(question);
          setShowForm(true);
        }}
        onDeleteSuccess={() => {
          setListVersion((version) => version + 1);
        }}
      />
    </div>
  );
}

export default QuestionBank;