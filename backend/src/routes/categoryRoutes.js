import express from "express";

import {
  getCategories,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin xem toàn bộ danh mục
router.get(
  "/manage",
  protect,
  authorizeRoles("admin"),
  getAllCategories
);

// Người dùng xem danh mục đang hoạt động
router.get("/", getCategories);

// Admin tạo danh mục
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createCategory
);

// Admin cập nhật danh mục
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateCategory
);

// Admin xóa mềm danh mục
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteCategory
);

export default router;