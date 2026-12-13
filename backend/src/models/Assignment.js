import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    // Khóa học chứa bài tập
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    // Giảng viên tạo bài tập
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Tiêu đề bài tập
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    // Nội dung bài tập
    description: {
      type: String,
      required: true,
    },

    // Hạn nộp bài
    dueDate: {
      type: Date,
      required: true,
    },

    // Điểm tối đa
    maxScore: {
      type: Number,
      default: 10,
      min: 1,
    },

    // Tài liệu đính kèm
    attachmentUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Tìm bài tập theo khóa học
assignmentSchema.index({ course: 1, dueDate: 1 });

const Assignment = mongoose.model(
  "Assignment",
  assignmentSchema
);

export default Assignment;