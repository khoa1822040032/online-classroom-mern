import User from "../models/User.js";
import Course from "../models/Course.js";
import Category from "../models/Category.js";
import Enrollment from "../models/Enrollment.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";

// ======================================
// DASHBOARD STATISTICS
// GET /api/dashboard/stats
// ======================================

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;

    // ==================================
    // 1. ADMIN STATISTICS
    // ==================================

    if (role === "admin") {
      const [
        totalUsers,
        activeUsers,
        blockedUsers,
        totalAdmins,
        totalTeachers,
        totalStudents,
        totalCourses,
        publishedCourses,
        totalCategories,
      ] = await Promise.all([
        User.countDocuments(),

        User.countDocuments({
          isActive: true,
        }),

        User.countDocuments({
          isActive: false,
        }),

        User.countDocuments({
          role: "admin",
        }),

        User.countDocuments({
          role: "teacher",
        }),

        User.countDocuments({
          role: "student",
        }),

        Course.countDocuments({
          isDeleted: { $ne: true },
        }),

        Course.countDocuments({
          status: "published",
          isDeleted: { $ne: true },
        }),

        Category.countDocuments(),
      ]);

      return res.status(200).json({
        success: true,
        stats: {
          totalUsers,
          activeUsers,
          blockedUsers,
          totalAdmins,
          totalTeachers,
          totalStudents,
          totalCourses,
          publishedCourses,
          totalCategories,
        },
      });
    }

    // ==================================
    // 2. TEACHER STATISTICS
    // ==================================

    if (role === "teacher") {
      // Lấy khóa học của Teacher
      const courses = await Course.find({
        teacher: userId,
        isDeleted: { $ne: true },
      }).select("_id status");

      const courseIds = courses.map(
        (course) => course._id
      );

      // Lấy danh sách ghi danh và bài tập
      const [
        enrollments,
        assignments,
      ] = await Promise.all([
        Enrollment.find({
          course: { $in: courseIds },
          status: {
            $in: ["active", "completed"],
          },
        }).select("student course"),

        Assignment.find({
          teacher: userId,
          course: { $in: courseIds },
        }).select("_id"),
      ]);

      // Đếm số sinh viên không trùng
      const uniqueStudents = new Set(
        enrollments.map(
          (item) => String(item.student)
        )
      );

      const assignmentIds = assignments.map(
        (item) => item._id
      );

      // Lấy các bài nộp
      const submissions = await Submission.find({
        assignment: {
          $in: assignmentIds,
        },
      }).select("status");

      const pendingSubmissions = submissions.filter(
        (item) => item.status === "submitted"
      ).length;

      const gradedSubmissions = submissions.filter(
        (item) => item.status === "graded"
      ).length;

      return res.status(200).json({
        success: true,
        stats: {
          totalCourses: courses.length,

          publishedCourses: courses.filter(
            (item) => item.status === "published"
          ).length,

          draftCourses: courses.filter(
            (item) => item.status === "draft"
          ).length,

          totalStudents: uniqueStudents.size,

          totalAssignments: assignments.length,

          totalSubmissions: submissions.length,

          pendingSubmissions,

          gradedSubmissions,
        },
      });
    }

    // ==================================
    // 3. STUDENT STATISTICS
    // ==================================

    if (role === "student") {
      // Lấy khóa học đã ghi danh
      const enrollments = await Enrollment.find({
        student: userId,
        status: {
          $in: ["active", "completed"],
        },
      }).select("course progress status");

      const courseIds = enrollments.map(
        (item) => item.course
      );

      // Lấy tất cả bài tập trong các khóa học
      const assignments = await Assignment.find({
        course: {
          $in: courseIds,
        },
      }).select("_id dueDate");

      const assignmentIds = assignments.map(
        (item) => item._id
      );

      // Lấy bài nộp của Student
      const submissions = await Submission.find({
        student: userId,
        assignment: {
          $in: assignmentIds,
        },
      }).select("assignment status score");

      const submittedIds = new Set(
        submissions.map(
          (item) => String(item.assignment)
        )
      );

      const now = new Date();

      // Bài tập chưa nộp và còn hạn
      const pendingAssignments = assignments.filter(
        (item) =>
          !submittedIds.has(String(item._id)) &&
          new Date(item.dueDate) >= now
      ).length;

      // Bài tập đã nộp nhưng chưa chấm
      const waitingForGrade = submissions.filter(
        (item) => item.status === "submitted"
      ).length;

      // Bài tập đã chấm
      const gradedAssignments = submissions.filter(
        (item) => item.status === "graded"
      ).length;

      // Tiến độ học tập trung bình
      const totalProgress = enrollments.reduce(
        (total, item) =>
          total + (item.progress || 0),
        0
      );

      const averageProgress =
        enrollments.length > 0
          ? Math.round(
              totalProgress / enrollments.length
            )
          : 0;

      const completedCourses = enrollments.filter(
        (item) => item.status === "completed"
      ).length;

      return res.status(200).json({
        success: true,
        stats: {
          enrolledCourses: enrollments.length,

          completedCourses,

          averageProgress,

          totalAssignments: assignments.length,

          submittedAssignments: submissions.length,

          pendingAssignments,

          waitingForGrade,

          gradedAssignments,
        },
      });
    }

    return res.status(403).json({
      success: false,
      message: "You do not have permission.",
    });

  } catch (error) {
    next(error);
  }
};