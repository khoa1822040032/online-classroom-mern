import mongoose from "mongoose";

// Khai báo cấu trúc dữ liệu User
const userSchema = new mongoose.Schema(
  {
    // Họ tên người dùng
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },

    // Email đăng nhập
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },

    // Mật khẩu
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    // Vai trò người dùng
    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      default: "student",
    },

    // Trạng thái tài khoản
    isActive: {
      type: Boolean,
      default: true,
    },

    // Ảnh đại diện
    avatar: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);



// Tạo Model User
const User = mongoose.model("User", userSchema);

export default User;