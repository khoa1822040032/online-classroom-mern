import "dotenv/config";

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import User from "./models/User.js";

const seedAdmin = async () => {
  try {
    // Lấy thông tin Admin từ file .env
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    // Kiểm tra thông tin cấu hình
    if (!name || !email || !password) {
      throw new Error(
        "Please configure ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env"
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Admin password must contain at least 8 characters."
      );
    }

    // Kết nối MongoDB
    await connectDB();

    // Kiểm tra email đã tồn tại
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log(
        "This email already exists. No account or role was changed."
      );
      return;
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 12);

    // Tạo tài khoản Admin
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    console.log("Admin account created successfully.");
    console.log(`Admin email: ${email}`);

  } catch (error) {
    console.error("Seed Admin Error:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();