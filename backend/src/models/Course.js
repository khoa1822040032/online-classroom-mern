import mongoose from "mongoose";

// Schema cho từng tài liệu trong khóa học
const materialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  // pdf, video, link hoặc reading
  type: {
    type: String,
    enum: ["pdf", "video", "link", "reading"],
    required: true,
  },
// Đường dẫn đến tài liệu hoặc video
url: {
  type: String,
  default: "",
  trim: true,
},
  // Đường dẫn file hoặc đường dẫn bên ngoài
  url: {
    type: String,
    default: "",
  },

  // Nội dung bài đọc
  content: {
    type: String,
    default: "",
  },

  description: {
    type: String,
    default: "",
  },

  addedAt: {
    type: Date,
    default: Date.now,
  },
});

// Schema khóa học
const courseSchema = new mongoose.Schema(
  {
    // Tên khóa học
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    // Mô tả khóa học
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Giảng viên tạo khóa học
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Danh mục khóa học
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // Ảnh đại diện khóa học
    thumbnail: {
      type: String,
      default: "",
    },

    // Danh sách tài liệu
    materials: {
      type: [materialSchema],
      default: [],
    },

    // Trạng thái khóa học
    // Trạng thái khóa học
status: {
  type: String,
  enum: ["draft", "published", "closed"],
  default: "draft",
},

// Trạng thái xóa mềm
isDeleted: {
  type: Boolean,
  default: false,
},
  },
  {
    timestamps: true,
  }
);

// Tối ưu truy vấn khóa học theo giảng viên
courseSchema.index({ teacher: 1, createdAt: -1 });

const Course = mongoose.model("Course", courseSchema);

export default Course;