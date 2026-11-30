
const Category = require("../models/Category");
const Book = require("../models/Book");

// GET ALL CATEGORIES + BOOK COUNTS
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    const categoryData = await Promise.all(
      categories.map(async (category) => {
        const bookCount = await Book.countDocuments({
          category: category.name,
        });

        return {
          ...category.toObject(),
          bookCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      total: categoryData.length,
      categories: categoryData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
      error: error.message,
    });
  }
};

// ADD CATEGORY
const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const categoryName = name.trim();

    const existingCategory = await Category.findOne({
      name: { $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    const category = await Category.create({
      name: categoryName,
      description: description?.trim() || "",
    });

    res.status(201).json({
      success: true,
      message: "Category added successfully.",
      category: {
        ...category.toObject(),
        bookCount: 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add category.",
      error: error.message,
    });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const newName = name.trim();
    const oldName = category.name;

    const duplicate = await Category.findOne({
      _id: { $ne: id },
      name: {
        $regex: `^${newName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "This category name already exists.",
      });
    }

    // Update existing books when category name changes
    if (oldName !== newName) {
      await Book.updateMany(
        { category: oldName },
        { $set: { category: newName } }
      );
    }

    category.name = newName;
    category.description = description?.trim() || "";

    await category.save();

    const bookCount = await Book.countDocuments({
      category: category.name,
    });

    res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category: {
        ...category.toObject(),
        bookCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update category.",
      error: error.message,
    });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const bookCount = await Book.countDocuments({
      category: category.name,
    });

    // Prevent deletion when books are assigned
    if (bookCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete this category. ${bookCount} book(s) are currently assigned to it.`,
      });
    }

    await Category.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete category.",
      error: error.message,
    });
  }
};

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
