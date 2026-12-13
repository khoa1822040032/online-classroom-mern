import mongoose from "mongoose";

import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Enrollment from "../models/Enrollment.js";

import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const submissionDir = path.resolve(
  __dirname,
  "../../uploads/submissions"
);

// Hàm xóa file an toàn
const removeSubmissionFile = async (filename) => {
  if (!filename) return;

  const safeFilename = path.basename(filename);

  const filePath = path.join(
    submissionDir,
    safeFilename
  );

  await fs.unlink(filePath).catch(() => {});
};
const isValidId = (id) => {
  return mongoose.isValidObjectId(id);
};

// ======================================
// 1. TEACHER - TẠO BÀI TẬP
// POST /api/assignments/courses/:courseId
// ======================================

export const createAssignment = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const {
      title,
      description,
      dueDate,
      maxScore,
    } = req.body;

    // Kiểm tra ID khóa học
    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Kiểm tra dữ liệu bắt buộc
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, description and due date.",
      });
    }

    // Kiểm tra ngày hết hạn
    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date.",
      });
    }

    // Kiểm tra điểm tối đa
    const parsedMaxScore =
      maxScore === undefined || maxScore === ""
        ? 10
        : Number(maxScore);

    if (
      !Number.isFinite(parsedMaxScore) ||
      parsedMaxScore < 1 ||
      parsedMaxScore > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum score must be between 1 and 100.",
      });
    }

    // Kiểm tra khóa học có thuộc Teacher hiện tại không
    const course = await Course.findOne({
      _id: courseId,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or you are not the owner.",
      });
    }

    // Tạo bài tập
    const assignment = await Assignment.create({
      course: course._id,
      teacher: req.user._id,
      title: title.trim(),
      description: description.trim(),
      dueDate: parsedDueDate,
      maxScore: parsedMaxScore,
    });

    return res.status(201).json({
      success: true,
      message: "Assignment created successfully.",
      assignment,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 2. TEACHER - XEM DANH SÁCH BÀI TẬP
// GET /api/assignments/courses/:courseId/teacher
// ======================================

export const getTeacherCourseAssignments = async (
  req,
  res,
  next
) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Kiểm tra quyền sở hữu khóa học
    const course = await Course.findOne({
      _id: courseId,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    }).select("title");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or you are not the owner.",
      });
    }

    const assignments = await Assignment.find({
      course: courseId,
      teacher: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      course,
      count: assignments.length,
      assignments,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 3. TEACHER - CẬP NHẬT BÀI TẬP
// PUT /api/assignments/:assignmentId
// ======================================

export const updateAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;

    const {
      title,
      description,
      dueDate,
      maxScore,
    } = req.body;

    if (!isValidId(assignmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID.",
      });
    }

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      teacher: req.user._id,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    const course = await Course.findOne({
      _id: assignment.course,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(403).json({
        success: false,
        message: "You do not own this course.",
      });
    }

    // Cập nhật tiêu đề
    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        !title.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Assignment title cannot be empty.",
        });
      }

      assignment.title = title.trim();
    }

    // Cập nhật mô tả
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Assignment description cannot be empty.",
        });
      }

      assignment.description = description.trim();
    }

    // Cập nhật hạn nộp
    if (dueDate !== undefined) {
      const parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date.",
        });
      }

      assignment.dueDate = parsedDueDate;
    }

    // Cập nhật điểm tối đa
    if (maxScore !== undefined) {
      const parsedMaxScore = Number(maxScore);

      if (
        !Number.isFinite(parsedMaxScore) ||
        parsedMaxScore < 1 ||
        parsedMaxScore > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Maximum score must be between 1 and 100.",
        });
      }

      assignment.maxScore = parsedMaxScore;
    }

    await assignment.save();

    return res.status(200).json({
      success: true,
      message: "Assignment updated successfully.",
      assignment,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 4. TEACHER - XÓA BÀI TẬP
// DELETE /api/assignments/:assignmentId
// ======================================

export const deleteAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;

    if (!isValidId(assignmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID.",
      });
    }

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      teacher: req.user._id,
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Xóa các bài nộp liên quan
    await Submission.deleteMany({
      assignment: assignment._id,
    });

    await Assignment.deleteOne({
      _id: assignment._id,
    });

    return res.status(200).json({
      success: true,
      message: "Assignment and related submissions deleted successfully.",
    });

  } catch (error) {
    next(error);
  }
};
// ======================================
// 5. STUDENT - XEM DANH SÁCH BÀI TẬP
// GET /api/assignments/courses/:courseId
// ======================================

export const getStudentCourseAssignments = async (
  req,
  res,
  next
) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Kiểm tra khóa học
    const course = await Course.findOne({
      _id: courseId,
      isDeleted: { $ne: true },
    }).select("title description");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // Kiểm tra sinh viên đã ghi danh
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
      status: {
        $in: ["active", "completed"],
      },
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course first.",
      });
    }

    // Lấy bài tập của khóa học
    const assignments = await Assignment.find({
      course: courseId,
    }).sort({ dueDate: 1 });

    // Lấy những bài nộp của sinh viên hiện tại
    const submissions = await Submission.find({
      student: req.user._id,
      assignment: {
        $in: assignments.map((item) => item._id),
      },
    }).select(
      "assignment answerText fileUrl submittedAt score feedback status gradedAt"
    );

    // Ghép bài nộp vào từng bài tập
    const result = assignments.map((assignment) => {
      const submission = submissions.find(
        (item) =>
          item.assignment.toString() ===
          assignment._id.toString()
      );

      return {
        ...assignment.toObject(),
        mySubmission: submission || null,
      };
    });

    return res.status(200).json({
      success: true,
      course,
      count: result.length,
      assignments: result,
    });

  } catch (error) {
    next(error);
  }
};
// ======================================
// 6. STUDENT - NỘP BÀI
// POST /api/assignments/:assignmentId/submissions
// ======================================

export const submitAssignment = async (
  req,
  res,
  next
) => {
  let uploadedFilename = req.file?.filename;

  try {
    const { assignmentId } = req.params;

    if (!isValidId(assignmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID.",
      });
    }

    // Tìm bài tập
    const assignment = await Assignment.findById(
      assignmentId
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Kiểm tra đã ghi danh
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: assignment.course,
      status: {
        $in: ["active", "completed"],
      },
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course.",
      });
    }

    // Kiểm tra hạn nộp
    if (Date.now() > new Date(assignment.dueDate).getTime()) {
      return res.status(400).json({
        success: false,
        message: "The submission deadline has passed.",
      });
    }

    // Tìm bài nộp cũ
    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id,
    });

    // Không cho sửa bài đã được chấm
    if (submission?.status === "graded") {
      return res.status(409).json({
        success: false,
        message: "This assignment has already been graded.",
      });
    }

    const answerText =
      typeof req.body.answerText === "string"
        ? req.body.answerText.trim()
        : "";

    // Giữ bài làm cũ nếu chỉ thay file
    const finalAnswerText =
      req.body.answerText !== undefined
        ? answerText
        : submission?.answerText || "";

    const finalFileUrl =
      uploadedFilename ||
      submission?.fileUrl ||
      "";

    // Phải có nội dung hoặc file
    if (!finalAnswerText && !finalFileUrl) {
      return res.status(400).json({
        success: false,
        message: "Please provide text or upload a file.",
      });
    }

    // Tạo hoặc cập nhật bài nộp
    const oldFileUrl = submission?.fileUrl || "";

    if (!submission) {
      submission = await Submission.create({
        assignment: assignmentId,
        student: req.user._id,
        answerText: finalAnswerText,
        fileUrl: finalFileUrl,
        submittedAt: new Date(),
        status: "submitted",
      });
    } else {
      submission.answerText = finalAnswerText;
      submission.fileUrl = finalFileUrl;
      submission.submittedAt = new Date();
      submission.status = "submitted";

      await submission.save();
    }

    // Xóa file cũ nếu sinh viên tải file mới
    if (
      uploadedFilename &&
      oldFileUrl &&
      oldFileUrl !== uploadedFilename
    ) {
      await removeSubmissionFile(oldFileUrl);
    }

    uploadedFilename = null;

    return res.status(200).json({
      success: true,
      message: "Assignment submitted successfully.",
      submission,
    });

  } catch (error) {
    if (uploadedFilename) {
      await removeSubmissionFile(uploadedFilename);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Submission already exists.",
      });
    }

    next(error);
  }
};
// ======================================
// 7. TẢI FILE BÀI ĐÃ NỘP
// GET /api/assignments/submissions/:submissionId/file
// ======================================

export const downloadSubmissionFile = async (
  req,
  res,
  next
) => {
  try {
    const { submissionId } = req.params;

    if (!isValidId(submissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID.",
      });
    }

    const submission = await Submission.findById(
      submissionId
    );

    if (!submission || !submission.fileUrl) {
      return res.status(404).json({
        success: false,
        message: "Submission file not found.",
      });
    }

    const assignment = await Assignment.findById(
      submission.assignment
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Student chỉ được tải file của chính mình
    if (req.user.role === "student") {
      if (
        submission.student.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot access this submission.",
        });
      }

      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: assignment.course,
        status: {
          $in: ["active", "completed"],
        },
      });

      if (!enrollment) {
        return res.status(403).json({
          success: false,
          message: "Enrollment required.",
        });
      }
    }

    // Teacher chỉ được tải file thuộc khóa học của mình
    if (req.user.role === "teacher") {
      const course = await Course.findOne({
        _id: assignment.course,
        teacher: req.user._id,
        isDeleted: { $ne: true },
      });

      if (!course) {
        return res.status(403).json({
          success: false,
          message: "You do not own this course.",
        });
      }
    }

    const filename = path.basename(submission.fileUrl);

    const filePath = path.join(
      submissionDir,
      filename
    );

    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({
        success: false,
        message: "File does not exist on the server.",
      });
    }

    return res.download(
      filePath,
      filename
    );

  } catch (error) {
    next(error);
  }
};
// ======================================
// 8. TEACHER - XEM DANH SÁCH BÀI NỘP
// GET /api/assignments/:assignmentId/submissions
// ======================================

export const getAssignmentSubmissions = async (
  req,
  res,
  next
) => {
  try {
    const { assignmentId } = req.params;

    if (!isValidId(assignmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID.",
      });
    }

    // Tìm bài tập
    const assignment = await Assignment.findById(
      assignmentId
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Kiểm tra khóa học có thuộc Teacher hiện tại không
    const course = await Course.findOne({
      _id: assignment.course,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    }).select("title");

    if (!course) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view submissions.",
      });
    }

    // Lấy danh sách bài nộp và thông tin sinh viên
    const submissions = await Submission.find({
      assignment: assignmentId,
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      course,
      assignment,
      count: submissions.length,
      submissions,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 9. TEACHER - CHẤM ĐIỂM BÀI NỘP
// PUT /api/assignments/submissions/:submissionId/grade
// ======================================

export const gradeSubmission = async (
  req,
  res,
  next
) => {
  try {
    const { submissionId } = req.params;

    const { score, feedback } = req.body;

    // Kiểm tra ID
    if (!isValidId(submissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID.",
      });
    }

    // Kiểm tra điểm
    if (
      score === undefined ||
      score === null ||
      score === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a score.",
      });
    }

    const parsedScore = Number(score);

    if (
      !Number.isFinite(parsedScore) ||
      parsedScore < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid score.",
      });
    }

    if (
      feedback !== undefined &&
      typeof feedback !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback must be text.",
      });
    }

    // Tìm bài nộp
    const submission = await Submission.findById(
      submissionId
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    // Tìm bài tập
    const assignment = await Assignment.findById(
      submission.assignment
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Kiểm tra quyền sở hữu khóa học
    const course = await Course.findOne({
      _id: assignment.course,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(403).json({
        success: false,
        message: "You cannot grade this submission.",
      });
    }

    // Kiểm tra điểm không vượt quá điểm tối đa
    if (parsedScore > assignment.maxScore) {
      return res.status(400).json({
        success: false,
        message: `Maximum score is ${assignment.maxScore}.`,
      });
    }

    // Lưu điểm và nhận xét
    submission.score = parsedScore;

    submission.feedback =
      feedback?.trim() || "";

    submission.status = "graded";

    submission.gradedAt = new Date();

    await submission.save();

    // Lấy thông tin sinh viên trả về
    await submission.populate(
      "student",
      "name email"
    );

    return res.status(200).json({
      success: true,
      message: "Submission graded successfully.",
      submission,
    });

  } catch (error) {
    next(error);
  }
};
// ======================================
// TEACHER - XEM BÀI NỘP
// ======================================

