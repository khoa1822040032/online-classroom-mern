import mongoose from "mongoose";

import Course from "../models/Course.js";
import Category from "../models/Category.js";

// ======================================
// HELPER: KIỂM TRA ID
// ======================================

const isValidId = (id) => {
  return mongoose.isValidObjectId(id);
};

// ======================================
// HELPER: KIỂM TRA DANH MỤC
// ======================================

const validateCategory = async (categoryId) => {
  if (!isValidId(categoryId)) {
    return null;
  }

  return await Category.findOne({
    _id: categoryId,
    isActive: true,
  });
};

// ======================================
// 1. TEACHER - TẠO KHÓA HỌC
// POST /api/courses
// ======================================

export const createCourse = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      thumbnail,
    } = req.body;

    // Kiểm tra dữ liệu
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, description and category.",
      });
    }

    // Kiểm tra danh mục
    const categoryExists = await validateCategory(category);

    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Category does not exist or is inactive.",
      });
    }

    // Tạo khóa học
    const course = await Course.create({
      title: title.trim(),
      description: description.trim(),
      category,
      teacher: req.user._id,
      thumbnail:
        typeof thumbnail === "string" ? thumbnail.trim() : "",
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      course,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 2. TEACHER - XEM KHÓA HỌC CỦA MÌNH
// GET /api/courses/my
// ======================================

export const getMyCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({
      teacher: req.user._id,
      isDeleted: { $ne: true },
    })
      .populate("category", "name description")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 3. TEACHER - XEM CHI TIẾT KHÓA HỌC CỦA MÌNH
// GET /api/courses/my/:id
// ======================================

export const getMyCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findOne({
      _id: id,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    }).populate("category", "name description");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 4. STUDENT - XEM KHÓA HỌC ĐÃ CÔNG BỐ
// GET /api/courses
// ======================================

export const getPublishedCourses = async (req, res, next) => {
  try {
    const query = {
      status: "published",
      isDeleted: { $ne: true },
    };

    // Tìm kiếm theo tên khóa học
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const keyword = req.query.search.trim();

      const escapedKeyword = keyword.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.title = {
        $regex: escapedKeyword,
        $options: "i",
      };
    }

    // Lọc theo danh mục
    if (req.query.category) {
      if (!isValidId(req.query.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID.",
        });
      }

      query.category = req.query.category;
    }

    const courses = await Course.find(query)
  .select("-materials")
  .populate("teacher", "name email avatar")
  .populate("category", "name")
  .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 5. STUDENT - XEM CHI TIẾT KHÓA HỌC CÔNG BỐ
// GET /api/courses/:id
// ======================================

export const getPublishedCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

   const course = await Course.findOne({
  _id: id,
  status: "published",
  isDeleted: { $ne: true },
})
  .select("-materials")
  .populate("teacher", "name email avatar")
  .populate("category", "name");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or not available.",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 6. TEACHER - CẬP NHẬT KHÓA HỌC
// PUT /api/courses/:id
// ======================================

export const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      category,
      thumbnail,
      status,
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Chỉ Teacher sở hữu khóa học mới được cập nhật
    const course = await Course.findOne({
      _id: id,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or you are not the owner.",
      });
    }

    // Kiểm tra danh mục nếu có cập nhật
    if (category !== undefined) {
      const categoryExists = await validateCategory(category);

      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          message: "Category does not exist or is inactive.",
        });
      }

      course.category = category;
    }

    // Cập nhật tiêu đề
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty.",
        });
      }

      course.title = title.trim();
    }

    // Cập nhật mô tả
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty.",
        });
      }

      course.description = description.trim();
    }

    // Cập nhật ảnh
    if (thumbnail !== undefined) {
      if (typeof thumbnail !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid thumbnail.",
        });
      }

      course.thumbnail = thumbnail.trim();
    }

    // Cập nhật trạng thái
    if (status !== undefined) {
      const allowedStatuses = [
        "draft",
        "published",
        "closed",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course status.",
        });
      }

      course.status = status;
    }

    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course updated successfully.",
      course,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 7. TEACHER - XÓA KHÓA HỌC (XÓA MỀM)
// DELETE /api/courses/:id
// ======================================

export const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findOne({
      _id: id,
      teacher: req.user._id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found or you are not the owner.",
      });
    }

    // Không xóa dữ liệu vật lý
    course.isDeleted = true;
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully.",
    });

  } catch (error) {
    next(error);
  }
};