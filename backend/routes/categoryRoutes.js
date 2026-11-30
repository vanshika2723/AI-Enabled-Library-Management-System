const express = require("express");
const router = express.Router();

const {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Authentication middleware
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin only
router.use(protect, adminOnly);

// Routes
router.get("/", getCategories);
router.post("/", addCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;