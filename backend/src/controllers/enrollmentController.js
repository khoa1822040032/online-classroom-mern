import mongoose from "mongoose";

import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

// ======================================
// HELPER: KIỂM TRA OBJECT ID
// ======================================

const isValidId = (id) => {
  return mongoose.isValidObjectId(id);
};

// ======================================
// 1. STUDENT - GHI DANH KHÓA HỌC
// POST /api/enrollments/:courseId
// ======================================

export const enrollCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Kiểm tra ID khóa học
    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Kiểm tra khóa học có tồn tại và đang mở không
    const course = await Course.findOne({
      _id: courseId,
      status: "published",
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course is not available for enrollment.",
      });
    }

    // Tìm bản ghi ghi danh cũ
    const existingEnrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });

    if (existingEnrollment) {

      // Không cho ghi danh nếu đang học hoặc đã hoàn thành
      if (
        existingEnrollment.status === "active" ||
        existingEnrollment.status === "completed"
      ) {
        return res.status(409).json({
          success: false,
          message: "You have already enrolled in this course.",
        });
      }

      // Nếu đã hủy trước đó thì cho phép ghi danh lại
      existingEnrollment.status = "active";
      existingEnrollment.progress = 0;
      existingEnrollment.completedMaterials = [];
      existingEnrollment.enrolledAt = new Date();

      await existingEnrollment.save();

      return res.status(200).json({
        success: true,
        message: "Enrollment reactivated successfully.",
        enrollment: existingEnrollment,
      });
    }

    // Tạo bản ghi ghi danh
    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId,
    });

    return res.status(201).json({
      success: true,
      message: "Enrolled successfully.",
      enrollment,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already enrolled in this course.",
      });
    }

    next(error);
  }
};

// ======================================
// 2. STUDENT - XEM KHÓA HỌC ĐÃ GHI DANH
// GET /api/enrollments/my
// ======================================

export const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user._id,
      status: {
        $in: ["active", "completed"],
      },
    })
      .populate({
        path: "course",
        populate: [
          {
            path: "teacher",
            select: "name email avatar",
          },
          {
            path: "category",
            select: "name",
          },
        ],
      })
      .sort({ enrolledAt: -1 });

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 3. TEACHER - XEM DANH SÁCH SINH VIÊN
// GET /api/enrollments/course/:courseId
// ======================================

export const getCourseEnrollments = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    if (!isValidId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Kiểm tra khóa học có thuộc giảng viên đang đăng nhập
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

    // Lấy danh sách sinh viên
    const enrollments = await Enrollment.find({
      course: courseId,
      status: {
        $in: ["active", "completed"],
      },
    })
      .populate("student", "name email avatar")
      .sort({ enrolledAt: -1 });

    return res.status(200).json({
      success: true,
      course: {
        _id: course._id,
        title: course.title,
      },
      count: enrollments.length,
      enrollments,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 4. STUDENT - HỦY GHI DANH
// DELETE /api/enrollments/:enrollmentId
// ======================================

export const cancelEnrollment = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;

    if (!isValidId(enrollmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    // Chỉ sinh viên sở hữu bản ghi mới được hủy
    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      student: req.user._id,
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    if (enrollment.status === "completed") {
      return res.status(400).json({
        success: false,
        message: "Completed course cannot be cancelled.",
      });
    }

    if (enrollment.status === "cancelled") {
      return res.status(409).json({
        success: false,
        message: "Enrollment has already been cancelled.",
      });
    }

    enrollment.status = "cancelled";

    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: "Enrollment cancelled successfully.",
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 5. STUDENT - HOÀN THÀNH TÀI LIỆU
// PATCH /api/enrollments/:enrollmentId/materials/:materialId/complete
// ======================================

export const completeMaterial = async (req, res, next) => {
  try {
    const { enrollmentId, materialId } = req.params;

    if (
      !isValidId(enrollmentId) ||
      !isValidId(materialId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment or material ID.",
      });
    }

    // Tìm ghi danh của sinh viên
    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      student: req.user._id,
      status: "active",
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Active enrollment not found.",
      });
    }

    // Lấy thông tin khóa học
    const course = await Course.findById(enrollment.course);

    if (!course || course.materials.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This course has no learning materials yet.",
      });
    }

    // Kiểm tra tài liệu có thuộc khóa học không
    const material = course.materials.id(materialId);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found in this course.",
      });
    }

    // Kiểm tra tài liệu đã hoàn thành chưa
    const alreadyCompleted =
      enrollment.completedMaterials.some(
        (id) => id.toString() === materialId
      );

    if (!alreadyCompleted) {
      enrollment.completedMaterials.push(material._id);
    }

    // Tính tiến độ học tập
    const totalMaterials = course.materials.length;

    const completedCount =
      enrollment.completedMaterials.length;

    enrollment.progress = Math.round(
      (completedCount / totalMaterials) * 100
    );

    // Hoàn thành khóa học khi đạt 100%
    if (enrollment.progress === 100) {
      enrollment.status = "completed";
    }

    await enrollment.save();

    return res.status(200).json({
      success: true,
      message: "Learning progress updated successfully.",
      progress: enrollment.progress,
      completedCount,
      totalMaterials,
      status: enrollment.status,
    });

  } catch (error) {
    next(error);
  }
};