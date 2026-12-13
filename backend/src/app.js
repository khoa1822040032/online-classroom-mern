
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// Import các Routes
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
// Xác định đường dẫn thư mục hiện tại
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Khởi tạo Express
const app = express();

// ======================================
// MIDDLEWARE
// ======================================

// Cấu hình CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

// Đọc dữ liệu JSON
app.use(express.json());

// Đọc dữ liệu Form
app.use(express.urlencoded({ extended: true }));

// ======================================
// UPLOAD FILE
// ======================================

// Cho phép truy cập file trong backend/uploads
app.use("/api/enrollments", enrollmentRoutes);
// DASHBOARD ROUTES
app.use("/api/dashboard", dashboardRoutes);
// ASSIGNMENT ROUTES
app.use("/api/assignments", assignmentRoutes);
// ======================================
// TEST API
// ======================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Online Classroom API is running",
  });
});

// ======================================
// AUTH ROUTES
// ======================================

app.use("/api/auth", authRoutes);

// ======================================
// COURSE ROUTES
// ======================================

app.use("/api/courses", courseRoutes);

// ======================================
// CATEGORY ROUTES
// ======================================

app.use("/api/categories", categoryRoutes);

// ======================================
// ENROLLMENT ROUTES
// ======================================

app.use("/api/enrollments", enrollmentRoutes);

// ======================================
// 404 NOT FOUND
// ======================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Not found - ${req.originalUrl}`,
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;
