import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Thư mục lưu bài nộp
const uploadDir = path.resolve(
  __dirname,
  "../../uploads/submissions"
);

// Tự tạo thư mục nếu chưa tồn tại
fs.mkdirSync(uploadDir, { recursive: true });

// Những loại file được phép
const allowedTypes = {
  ".pdf": [
    "application/pdf",
  ],
  ".doc": [
    "application/msword",
  ],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ".txt": [
    "text/plain",
  ],
  ".zip": [
    "application/zip",
    "application/x-zip-compressed",
  ],
};

// Cấu hình lưu file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const filename =
      `submission-${randomUUID()}${extension}`;

    cb(null, filename);
  },
});

// Kiểm tra định dạng file
const fileFilter = (req, file, cb) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  const validMimes = allowedTypes[extension];

  if (
    validMimes &&
    validMimes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  cb(
    new Error(
      "Chỉ chấp nhận PDF, DOC, DOCX, TXT hoặc ZIP."
    )
  );
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// Middleware upload một file
export const uploadSingleSubmission = (
  req,
  res,
  next
) => {
  upload.single("submissionFile")(
    req,
    res,
    (error) => {
      if (!error) {
        return next();
      }

      if (
        error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE"
      ) {
        return res.status(413).json({
          success: false,
          message: "File không được vượt quá 10 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          error.message || "Upload file thất bại.",
      });
    }
  );
};