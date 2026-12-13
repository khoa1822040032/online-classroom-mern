
import mongoose from "mongoose";
import fs from "fs/promises";

import Course from "../models/Course.js";
import path from "path";
import { fileURLToPath } from "url";
import Enrollment from "../models/Enrollment.js";
// ======================================
// 1. KIỂM TRA QUYỀN SỞ HỮU KHÓA HỌC
// ======================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const verifyTeacherCourseOwnership = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    // Kiểm tra ID có hợp lệ không
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Tìm khóa học do Teacher hiện tại sở hữu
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

    // Lưu khóa học để Controller phía sau sử dụng
    req.course = course;

    next();

  } catch (error) {
    next(error);
  }
};


// ======================================
// 2. TEACHER - UPLOAD TÀI LIỆU PDF
// POST /api/courses/:id/materials
// ======================================

export const uploadCoursePdf = async (req, res, next) => {

  const uploadedFilePath = req.file?.path;

  try {

    // Kiểm tra file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF file.",
      });
    }

    // Lấy tên tài liệu
    const title =
      typeof req.body.title === "string"
        ? req.body.title.trim()
        : "";

    if (!title) {

      // Xóa file nếu thiếu tiêu đề
      await fs.unlink(uploadedFilePath).catch(() => {});

      return res.status(400).json({
        success: false,
        message: "Please provide material title.",
      });
    }

    // Lấy mô tả
    const description =
      typeof req.body.description === "string"
        ? req.body.description.trim()
        : "";

    // Tạo thông tin tài liệu
    const material = {
      title,
      type: "pdf",
      url: `/uploads/materials/${req.file.filename}`,
      description,
    };

    // Thêm tài liệu vào khóa học
    req.course.materials.push(material);

    // Lưu vào MongoDB
    await req.course.save();

    // Lấy tài liệu vừa tạo
    const savedMaterial =
      req.course.materials[req.course.materials.length - 1];

    return res.status(201).json({
      success: true,
      message: "PDF material uploaded successfully.",
      material: savedMaterial,
    });

  } catch (error) {

    // Nếu lưu thất bại, xóa file đã upload
    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(() => {});
    }

    next(error);
  }
};

// ======================================
// 3. STUDENT - XEM TÀI LIỆU KHÓA HỌC
// GET /api/courses/:id/materials
// ======================================

export const getStudentCourseMaterials = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 1. Kiểm tra Course ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // 2. Tìm khóa học
    const course = await Course.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // 3. Kiểm tra sinh viên đã ghi danh chưa
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: id,
      status: {
        $in: ["active", "completed"],
      },
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to view materials.",
      });
    }

    // 4. Chuẩn bị danh sách tài liệu
    const materials = course.materials.map((material) => {
      const item = material.toObject();

      // Thay URL PDF công khai bằng API có bảo vệ
      if (item.type === "pdf") {
        item.url =
          `/api/courses/${id}/materials/${item._id}/file`;
      }

      return item;
    });

    // 5. Trả kết quả
    return res.status(200).json({
      success: true,
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
      },
      count: materials.length,
      materials,
      progress: enrollment.progress,
    });

  } catch (error) {
    next(error);
  }
};


// ======================================
// 4. STUDENT / TEACHER - MỞ FILE PDF
// GET /api/courses/:id/materials/:materialId/file
// ======================================

export const downloadCoursePdf = async (req, res, next) => {
  try {
    const { id, materialId } = req.params;

    // 1. Kiểm tra ID
    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(materialId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course or material ID.",
      });
    }

    // 2. Tìm khóa học
    const course = await Course.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // 3. Kiểm tra quyền truy cập
    let hasAccess = false;

    if (req.user.role === "teacher") {
      hasAccess =
        course.teacher.toString() === req.user._id.toString();
    }

    if (req.user.role === "student") {
      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: id,
        status: {
          $in: ["active", "completed"],
        },
      });

      hasAccess = Boolean(enrollment);
    }

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this file.",
      });
    }

    // 4. Tìm tài liệu
    const material = course.materials.id(materialId);

    if (!material || material.type !== "pdf") {
      return res.status(404).json({
        success: false,
        message: "PDF material not found.",
      });
    }

    // 5. Kiểm tra đường dẫn file an toàn
    const expectedPrefix = "/uploads/materials/";

    if (!material.url.startsWith(expectedPrefix)) {
      return res.status(404).json({
        success: false,
        message: "Invalid material file path.",
      });
    }

    const fileName = path.basename(material.url);

    if (!fileName || !fileName.endsWith(".pdf")) {
      return res.status(404).json({
        success: false,
        message: "Invalid PDF file.",
      });
    }

    // 6. Xác định đường dẫn file trên máy tính
    const filePath = path.resolve(
      __dirname,
      "../../uploads/materials",
      fileName
    );

    // 7. Trả file PDF về trình duyệt
    return res.sendFile(
      filePath,
      {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${fileName}"`,
        },
      },
      (error) => {
        if (error && !res.headersSent) {
          if (error.code === "ENOENT") {
            return res.status(404).json({
              success: false,
              message: "PDF file does not exist.",
            });
          }

          next(error);
        }
      }
    );

  } catch (error) {
    next(error);
  }
};

// ======================================
// 5. TEACHER - THÊM VIDEO, LINK, BÀI ĐỌC
// POST /api/courses/:id/materials/content
// ======================================

export const addCourseMaterial = async (req, res, next) => {
  try {
    const {
      title,
      type,
      url,
      content,
      description,
    } = req.body;

    // 1. Kiểm tra tiêu đề
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide material title.",
      });
    }

    // 2. Chỉ cho phép video, link và reading
    // PDF phải sử dụng API upload file riêng
    const allowedTypes = ["video", "link", "reading"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material type.",
      });
    }

    let materialUrl = "";

    // 3. Kiểm tra URL đối với video và link
    if (type === "video" || type === "link") {
      if (typeof url !== "string" || !url.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please provide material URL.",
        });
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(url.trim());
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid URL.",
        });
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({
          success: false,
          message: "Only HTTP and HTTPS URLs are allowed.",
        });
      }

      // Video chỉ chấp nhận đường dẫn YouTube
      if (type === "video") {
        const allowedHosts = [
          "youtube.com",
          "www.youtube.com",
          "m.youtube.com",
          "youtu.be",
          "www.youtu.be",
        ];

        if (!allowedHosts.includes(parsedUrl.hostname.toLowerCase())) {
          return res.status(400).json({
            success: false,
            message: "Video URL must be a valid YouTube link.",
          });
        }
      }

      materialUrl = parsedUrl.toString();
    }

    // 4. Bài đọc phải có nội dung
    if (
      type === "reading" &&
      (typeof content !== "string" || !content.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide reading content.",
      });
    }

    // 5. Tạo tài liệu mới
    const material = {
      title: title.trim(),
      type,
      url: materialUrl,
      content:
        typeof content === "string" ? content.trim() : "",
      description:
        typeof description === "string"
          ? description.trim()
          : "",
    };

    // 6. Thêm vào khóa học của Teacher
    req.course.materials.push(material);

    // 7. Lưu MongoDB
    await req.course.save();

    // 8. Trả kết quả
    const savedMaterial =
      req.course.materials[req.course.materials.length - 1];

    return res.status(201).json({
      success: true,
      message: "Learning material added successfully.",
      material: savedMaterial,
    });

  } catch (error) {
    next(error);
  }
};

 // ======================================
 // 6. TEACHER - XÓA TÀI LIỆU KHÓA HỌC
 // DELETE /api/courses/:id/materials/:materialId
 // ======================================

export const deleteCourseMaterial = async (req, res, next) => {
  try {
    const { materialId } = req.params;

    // 1. Kiểm tra Material ID
    if (!mongoose.isValidObjectId(materialId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material ID.",
      });
    }

    // 2. Lấy khóa học đã được middleware kiểm tra quyền sở hữu
    const course = req.course;

    // 3. Tìm tài liệu trong khóa học
    const material = course.materials.id(materialId);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found.",
      });
    }

    // 4. Chuẩn bị đường dẫn file nếu tài liệu là PDF
    let filePath = null;

    if (material.type === "pdf") {
      const expectedPrefix = "/uploads/materials/";

      if (
        typeof material.url !== "string" ||
        !material.url.startsWith(expectedPrefix)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid PDF file path.",
        });
      }

      const fileName = path.basename(material.url);

      if (
        !fileName ||
        fileName !== material.url.slice(expectedPrefix.length) ||
        !fileName.toLowerCase().endsWith(".pdf")
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid PDF file.",
        });
      }

      filePath = path.resolve(
        __dirname,
        "../../uploads/materials",
        fileName
      );
    }

    // 5. Xóa tài liệu khỏi Course Model
    course.materials.pull(materialId);

    await course.save();

    // 6. Lấy những sinh viên đang học hoặc đã hoàn thành
    const enrollments = await Enrollment.find({
      course: course._id,
      status: {
        $in: ["active", "completed"],
      },
    });

    // 7. Tính lại tiến độ cho từng sinh viên
    const remainingMaterialIds = course.materials.map(
      (item) => item._id.toString()
    );

    for (const enrollment of enrollments) {
      const completedIds = enrollment.completedMaterials
        .map((id) => id.toString())
        .filter((id) => remainingMaterialIds.includes(id));

      enrollment.completedMaterials = completedIds;

      const totalMaterials = course.materials.length;
      const completedCount = completedIds.length;

      enrollment.progress =
        totalMaterials === 0
          ? 0
          : Math.round(
              (completedCount / totalMaterials) * 100
            );

      // Cập nhật trạng thái khóa học
      if (totalMaterials > 0 && enrollment.progress === 100) {
        enrollment.status = "completed";
      } else {
        enrollment.status = "active";
      }

      await enrollment.save();
    }

    // 8. Xóa file PDF khỏi ổ cứng
    let fileDeleted = null;

    if (filePath) {
      try {
        await fs.unlink(filePath);
        fileDeleted = true;
      } catch (error) {
        // File không tồn tại cũng không ảnh hưởng việc xóa
        if (error.code === "ENOENT") {
          fileDeleted = true;
        } else {
          fileDeleted = false;
          console.error("Unable to delete PDF file:", error);
        }
      }
    }

    // 9. Trả kết quả
    return res.status(200).json({
      success: true,
      message: "Material deleted successfully.",
      deletedMaterial: {
        _id: materialId,
        title: material.title,
        type: material.type,
      },
      fileDeleted,
      updatedEnrollments: enrollments.length,
    });

  } catch (error) {
    next(error);
  }
};
