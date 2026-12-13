import express from "express";

import {
  createAssignment,
  getTeacherCourseAssignments,
  updateAssignment,
  deleteAssignment,
  getStudentCourseAssignments,
  submitAssignment,
  downloadSubmissionFile,
} from "../controllers/assignmentController.js";
import {
  getAssignmentSubmissions,
  gradeSubmission,
} from "../controllers/assignmentController.js";
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  uploadSingleSubmission,
} from "../middleware/submissionUploadMiddleware.js";

const router = express.Router();

// ======================================
// STUDENT - XEM BÀI TẬP
// ======================================

router.get(
  "/courses/:courseId",
  protect,
  authorizeRoles("student"),
  getStudentCourseAssignments
);

// ======================================
// STUDENT - NỘP BÀI
// ======================================

router.post(
  "/:assignmentId/submissions",
  protect,
  authorizeRoles("student"),
  uploadSingleSubmission,
  submitAssignment
);

// ======================================
// STUDENT / TEACHER - TẢI FILE BÀI NỘP
// ======================================

router.get(
  "/submissions/:submissionId/file",
  protect,
  authorizeRoles("student", "teacher"),
  downloadSubmissionFile
);

// ======================================
// TEACHER - TẠO BÀI TẬP
// ======================================

router.post(
  "/courses/:courseId",
  protect,
  authorizeRoles("teacher"),
  createAssignment
);

// ======================================
// TEACHER - XEM BÀI TẬP
// ======================================

router.get(
  "/courses/:courseId/teacher",
  protect,
  authorizeRoles("teacher"),
  getTeacherCourseAssignments
);

// ======================================
// TEACHER - SỬA BÀI TẬP
// ======================================

router.put(
  "/:assignmentId",
  protect,
  authorizeRoles("teacher"),
  updateAssignment
);

// ======================================
// TEACHER - XÓA BÀI TẬP
// ======================================

router.delete(
  "/:assignmentId",
  protect,
  authorizeRoles("teacher"),
  deleteAssignment
);
// TEACHER - XEM BÀI NỘP
router.get(
  "/:assignmentId/submissions",
  protect,
  authorizeRoles("teacher"),
  getAssignmentSubmissions
);

// TEACHER - CHẤM ĐIỂM
router.put(
  "/submissions/:submissionId/grade",
  protect,
  authorizeRoles("teacher"),
  gradeSubmission
);
export default router;