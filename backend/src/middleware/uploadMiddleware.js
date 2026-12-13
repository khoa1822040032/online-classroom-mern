
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

// ========================================
// 1. Xác định đường dẫn thư mục hiện tại
// ========================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Đường dẫn lưu file PDF:
// backend/uploads/materials
const uploadDir = path.resolve(
  __dirname,
  "../../uploads/materials"
);

// Tự động tạo thư mục nếu chưa tồn tại
fs.mkdirSync(uploadDir, { recursive: true });


// ========================================
// 2. Cấu hình nơi lưu file
// ========================================

const storage = multer.diskStorage({

  // Xác định thư mục lưu file
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  // Đặt tên file mới để tránh trùng lặp
  filename: (req, file, cb) => {

    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const uniqueName = `material-${randomUUID()}${extension}`;

    cb(null, uniqueName);
  }
});


// ========================================
// 3. Kiểm tra định dạng file
// ========================================

const fileFilter = (req, file, cb) => {

  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  // Chỉ cho phép file có đuôi .pdf
  const isPdfExtension = extension === ".pdf";

  // Kiểm tra MIME type của file
  const isPdfMimeType = file.mimetype === "application/pdf";

  if (isPdfExtension && isPdfMimeType) {

    // File hợp lệ, cho phép upload
    cb(null, true);

  } else {

    // File không hợp lệ, từ chối upload
    cb(new Error("Chỉ chấp nhận file PDF."));

  }
};


// ========================================
// 4. Khởi tạo Multer
// ========================================

const uploadMaterial = multer({

  storage: storage,

  fileFilter: fileFilter,

  // Giới hạn dung lượng mỗi file: 10 MB
  limits: {
    fileSize: 10 * 1024 * 1024
  }

});


// ========================================
// 5. Xuất cấu hình để sử dụng ở Route
// ========================================
// ======================================
// XỬ LÝ UPLOAD FILE PDF
// ======================================

export const uploadSingleMaterial = (req, res, next) => {

  uploadMaterial.single("material")(req, res, (error) => {

    if (!error) {
      return next();
    }

    // File vượt quá 10 MB
    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      return res.status(413).json({
        success: false,
        message: "File size must not exceed 10 MB.",
      });
    }

    // Lỗi định dạng hoặc lỗi upload khác
    return res.status(400).json({
      success: false,
      message: error.message || "File upload failed.",
    });

  });
};
export default uploadMaterial;
