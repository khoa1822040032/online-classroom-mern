import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    // Bài tập được nộp
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    // Sinh viên nộp bài
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Nội dung bài làm
    answerText: {
      type: String,
      trim: true,
      default: "",
    },

    // File bài làm
    fileUrl: {
      type: String,
      default: "",
    },

    // Thời gian nộp
    submittedAt: {
      type: Date,
      default: Date.now,
    },

    // Điểm số
    score: {
      type: Number,
      default: null,
      min: 0,
    },

    // Nhận xét giảng viên
    feedback: {
      type: String,
      default: "",
    },

    // Trạng thái bài nộp
    status: {
      type: String,
      enum: ["submitted", "graded"],
      default: "submitted",
    },

    // Thời gian chấm điểm
    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Bài làm phải có nội dung hoặc file
submissionSchema.pre("validate", function () {
  if (!this.answerText?.trim() && !this.fileUrl?.trim()) {
    this.invalidate(
      "answerText",
      "Please provide text content or upload a file."
    );
  }
});

// Mỗi sinh viên có một bản ghi cho mỗi bài tập
submissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

const Submission = mongoose.model(
  "Submission",
  submissionSchema
);

export default Submission;