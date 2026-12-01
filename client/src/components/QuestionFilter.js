import React from "react";

function QuestionFilter() {
  return (
    <div className="question-filter">
      {/* Tìm kiếm */}
      <input
        type="text"
        placeholder="Nhập nội dung câu hỏi cần tìm..."
        className="search-input"
      />

      {/* Lọc môn học */}
      <select className="filter-select">
        <option value="">Tất cả môn học</option>
        <option value="web">Lập trình Web</option>
        <option value="java">Lập trình Java</option>
        <option value="database">Cơ sở dữ liệu</option>
      </select>

      {/* Lọc độ khó */}
      <select className="filter-select">
        <option value="">Tất cả độ khó</option>
        <option value="easy">Dễ</option>
        <option value="medium">Trung bình</option>
        <option value="hard">Khó</option>
      </select>

      {/* Lọc loại câu hỏi */}
      <select className="filter-select">
        <option value="">Tất cả loại câu hỏi</option>
        <option value="single">Một đáp án</option>
        <option value="multiple">Nhiều đáp án</option>
      </select>
    </div>
  );
}

export default QuestionFilter;