

import express from "express";

// Import Course Controller
import {
  createCourse,
  getMyCourses,
  getMyCourseById,
  getPublishedCourses,
  getPublishedCourseById,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";

// Import Authentication Middleware
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

// Import Material Controller
import {
  verifyTeacherCourseOwnership,
  uploadCoursePdf,
  getStudentCourseMaterials,
  downloadCoursePdf,
  addCourseMaterial,
  deleteCourseMaterial,
} from "../controllers/materialController.js";

// Import Upload Middleware
import {
  uploadSingleMaterial,
} from "../middleware/uploadMiddleware.js";

const router = express.Router();




// ======================================
// TEACHER ROUTES - QUẢN LÝ KHÓA HỌC
// ======================================

// Tạo khóa học
router.post(
  "/",
  protect,
  authorizeRoles("teacher"),
  createCourse
);

// Xem khóa học của mình
router.get(
  "/my",
  protect,
  authorizeRoles("teacher"),
  getMyCourses
);

// Xem chi tiết khóa học của mình
router.get(
  "/my/:id",
  protect,
  authorizeRoles("teacher"),
  getMyCourseById
);

// Cập nhật khóa học
router.put(
  "/:id",
  protect,
  authorizeRoles("teacher"),
  updateCourse
);

// Xóa khóa học
router.delete(
  "/:id",
  protect,
  authorizeRoles("teacher"),
  deleteCourse
);


// ======================================
// TEACHER ROUTES - QUẢN LÝ TÀI LIỆU
// ======================================
// Xóa tài liệu khỏi khóa học
// DELETE /api/courses/:id/materials/:materialId

router.delete(
  "/:id/materials/:materialId",
  protect,
  authorizeRoles("teacher"),
  verifyTeacherCourseOwnership,
  deleteCourseMaterial
);
// Upload tài liệu PDF
// POST /api/courses/:id/materials
router.post(
  "/:id/materials",
  protect,
  authorizeRoles("teacher"),
  verifyTeacherCourseOwnership,
  uploadSingleMaterial,
  uploadCoursePdf
);

// Thêm Video, Link, bài đọc
// POST /api/courses/:id/materials/content
router.post(
  "/:id/materials/content",
  protect,
  authorizeRoles("teacher"),
  verifyTeacherCourseOwnership,
  addCourseMaterial
);


// ======================================
// STUDENT ROUTES - XEM TÀI LIỆU
// ======================================

// Xem danh sách tài liệu trong khóa học
// GET /api/courses/:id/materials
router.get(
  "/:id/materials",
  protect,
  authorizeRoles("student"),
  getStudentCourseMaterials
);

// Mở PDF có xác thực
// GET /api/courses/:id/materials/:materialId/file
router.get(
  "/:id/materials/:materialId/file",
  protect,
  authorizeRoles("student", "teacher"),
  downloadCoursePdf
);


// ======================================
// PUBLIC ROUTES - KHÓA HỌC
// ======================================

// Student xem danh sách khóa học đã công bố
router.get(
  "/",
  getPublishedCourses
);

// Student xem chi tiết khóa học đã công bố
router.get(
  "/:id",
  getPublishedCourseById
);


// ======================================
// EXPORT ROUTER
// ======================================

export default router;
