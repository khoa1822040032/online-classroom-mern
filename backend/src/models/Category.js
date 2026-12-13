import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // Tên danh mục
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 100,
    },

    // Mô tả danh mục
    description: {
      type: String,
      default: "",
      maxlength: 500,
    },

    // Trạng thái danh mục
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Tạo Model Category
const Category = mongoose.model(
  "Category",
  categorySchema
);

export default Category;