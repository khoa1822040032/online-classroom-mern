import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    // Sinh viên ghi danh
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Khóa học được ghi danh
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    // Ngày ghi danh
    enrolledAt: {
      type: Date,
      default: Date.now,
    },

    // Tiến độ học tập (%)
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    // Những tài liệu đã hoàn thành
    completedMaterials: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
        },
      ],
      default: [],
    },

    // Trạng thái ghi danh
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Ngăn sinh viên ghi danh trùng khóa học
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
);

const Enrollment = mongoose.model(
  "Enrollment",
  enrollmentSchema
);

export default Enrollment;