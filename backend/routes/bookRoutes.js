
const express = require("express");
const router = express.Router();

const {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// PUBLIC ROUTES
// Anyone can explore and search books without login
router.get("/", getBooks);
router.get("/:id", getBookById);

// ADMIN ONLY ROUTES
router.post("/", protect, adminOnly, addBook);
router.put("/:id", protect, adminOnly, updateBook);
router.delete("/:id", protect, adminOnly, deleteBook);

module.exports = router;
