import "dotenv/config";

import {
  User,
  Course,
  Enrollment,
  Assignment,
  Submission,
  Category,
} from "./models/index.js";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

// Kiểm tra các Models đã được đăng ký
console.log(
  "Mongoose Models loaded:",
  [
    User.modelName,
    Course.modelName,
    Enrollment.modelName,
    Assignment.modelName,
    Submission.modelName,
    Category.modelName,
  ].join(", ")
);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Cannot start server:", error.message);
    process.exit(1);
  }
};

startServer();