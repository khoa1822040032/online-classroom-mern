import express from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/authController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================
// AUTHENTICATION ROUTES
// ======================================

// Đăng ký
router.post("/register", register);

// Đăng nhập
router.post("/login", login);

// Lấy thông tin người dùng hiện tại
router.get("/me", protect, getMe);


// ======================================
// ROLE TEST ROUTES
// Các API tạm thời để kiểm tra phân quyền
// ======================================

router.get(
  "/test/student",
  protect,
  authorizeRoles("student"),
  (req, res) => {
    res.json({
      success: true,
      message: "Student access granted.",
      role: req.user.role,
    });
  }
);

router.get(
  "/test/teacher",
  protect,
  authorizeRoles("teacher"),
  (req, res) => {
    res.json({
      success: true,
      message: "Teacher access granted.",
      role: req.user.role,
    });
  }
);

router.get(
  "/test/admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted.",
      role: req.user.role,
    });
  }
);

export default router;