import React from "react";

function QuestionFilter({
  keyword,
  setKeyword,
  difficulty,
  setDifficulty,
  type,
  setType,
}) {
  return (
    <div className="question-filter">
      {/* Tìm kiếm */}
      <input
        type="text"
        placeholder="Nhập nội dung câu hỏi cần tìm..."
        className="search-input"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      />

      {/* Lọc độ khó */}
      <select
        className="filter-select"
        value={difficulty}
        onChange={(e) => setDifficulty(e.target.value)}
      >
        <option value="">Tất cả độ khó</option>
        <option value="easy">Dễ</option>
        <option value="medium">Trung bình</option>
        <option value="hard">Khó</option>
      </select>

      {/* Lọc loại câu hỏi */}
      <select
        className="filter-select"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="">Tất cả loại câu hỏi</option>
        <option value="single">Một đáp án</option>
        <option value="multiple">Nhiều đáp án</option>
      </select>
    </div>
  );
}

export default QuestionFilter;
