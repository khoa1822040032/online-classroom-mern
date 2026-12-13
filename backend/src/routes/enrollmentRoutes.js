import express from "express";

import {
  enrollCourse,
  getMyEnrollments,
  getCourseEnrollments,
  cancelEnrollment,
  completeMaterial,
} from "../controllers/enrollmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================
// STUDENT - GHI DANH
// ======================================

router.post(
  "/:courseId",
  protect,
  authorizeRoles("student"),
  enrollCourse
);

// ======================================
// STUDENT - XEM KHÓA HỌC ĐÃ GHI DANH
// ======================================

router.get(
  "/my",
  protect,
  authorizeRoles("student"),
  getMyEnrollments
);

// ======================================
// TEACHER - XEM DANH SÁCH HỌC VIÊN
// ======================================

router.get(
  "/course/:courseId",
  protect,
  authorizeRoles("teacher"),
  getCourseEnrollments
);

// ======================================
// STUDENT - ĐÁNH DẤU TÀI LIỆU HOÀN THÀNH
// ======================================

router.patch(
  "/:enrollmentId/materials/:materialId/complete",
  protect,
  authorizeRoles("student"),
  completeMaterial
);

// ======================================
// STUDENT - HỦY GHI DANH
// ======================================

router.delete(
  "/:enrollmentId",
  protect,
  authorizeRoles("student"),
  cancelEnrollment
);

export default router;