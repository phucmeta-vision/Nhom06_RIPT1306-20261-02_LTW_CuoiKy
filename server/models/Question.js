const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

        options: {
          type: [
            {
              id: {
                type: String,
                required: true,
              },
              content: {
                type: String,
                required: true,
                trim: true,
              },
            },
          ],
          validate: {
            validator: function (options) {
              return options.length >= 2;
            },
            message: "Câu hỏi phải có ít nhất 2 lựa chọn.",
          },
        },

        correctAnswers: {
          type: [String],
          required: true,
          validate: [
            {
              validator: function (answers) {
                return answers.length >= 1;
              },
              message: "Vui lòng chọn ít nhất một đáp án đúng.",
            },
            {
              validator: function (answers) {
                if (this.type === "single") {
                  return answers.length === 1;
                }

                return true;
              },
              message: "Câu hỏi một đáp án chỉ được có đúng một đáp án đúng.",
            },
            {
              validator: function (answers) {
                const optionIds = this.options.map((option) => option.id);
                return answers.every((answer) => optionIds.includes(answer));
              },
              message: "Đáp án đúng phải thuộc danh sách lựa chọn.",
            },
          ],
        },

    type: {
      type: String,
      enum: ["single", "multiple"],
      required: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Question", questionSchema);