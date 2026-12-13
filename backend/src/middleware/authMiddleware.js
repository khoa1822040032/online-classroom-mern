import jwt from "jsonwebtoken";

import User from "../models/User.js";

// ======================================
// PROTECT - KIỂM TRA ĐĂNG NHẬP
// ======================================

export const protect = async (req, res, next) => {

  // Lấy Authorization Header
  const authHeader = req.headers.authorization;

  // Kiểm tra người dùng đã gửi Token chưa
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please login.",
    });
  }

  // Lấy phần Token sau chữ Bearer
  const token = authHeader.split(" ")[1];

  let decoded;

  // Xác minh JWT
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token has expired. Please login again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }

  try {
    // Tìm tài khoản từ ID được lưu trong JWT
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    // Kiểm tra tài khoản có bị khóa không
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled.",
      });
    }

    // Lưu thông tin người dùng vào request
    req.user = user;

    // Cho phép đi tiếp đến Controller
    next();

  } catch (error) {
    next(error);
  }
};

// ======================================
// AUTHORIZE - KIỂM TRA QUYỀN
// ======================================

export const authorizeRoles = (...allowedRoles) => {

  return (req, res, next) => {

    // Kiểm tra đã xác thực chưa
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Kiểm tra vai trò người dùng
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    // Có quyền truy cập
    next();
  };
};