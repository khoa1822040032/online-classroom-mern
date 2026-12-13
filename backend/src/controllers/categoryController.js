import mongoose from "mongoose";

import Category from "../models/Category.js";

// ======================================
// 1. XEM DANH MỤC ĐANG HOẠT ĐỘNG
// GET /api/categories
// ======================================

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 2. ADMIN - XEM TẤT CẢ DANH MỤC
// GET /api/categories/manage
// ======================================

export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// 3. ADMIN - TẠO DANH MỤC
// POST /api/categories
// ======================================

export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description:
        typeof description === "string"
          ? description.trim()
          : "",
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name already exists.",
      });
    }

    next(error);
  }
};

// ======================================
// 4. ADMIN - CẬP NHẬT DANH MỤC
// PUT /api/categories/:id
// ======================================

export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }

      category.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid category description.",
        });
      }

      category.description = description.trim();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Invalid category status.",
        });
      }

      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name already exists.",
      });
    }

    next(error);
  }
};

// ======================================
// 5. ADMIN - XÓA DANH MỤC (XÓA MỀM)
// DELETE /api/categories/:id
// ======================================

export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Không xóa vật lý, chỉ ngừng sử dụng danh mục
    category.isActive = false;

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category deactivated successfully.",
    });

  } catch (error) {
    next(error);
  }
};