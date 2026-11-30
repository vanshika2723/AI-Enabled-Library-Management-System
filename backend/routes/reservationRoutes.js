
const express = require("express");
const router = express.Router();

const {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservationStatus,
} = require("../controllers/reservationController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// Student role protection
const studentOnly = (req, res, next) => {
  if (
    req.user &&
    String(req.user.role).toLowerCase() === "student"
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Students only.",
  });
};

// ===============================
// STUDENT ROUTES
// ===============================

// Create reservation
router.post("/", protect, studentOnly, createReservation);

// Get my reservations
router.get("/my", protect, studentOnly, getMyReservations);

// Cancel my reservation
router.patch("/:id/cancel", protect, studentOnly, cancelReservation);

// ===============================
// ADMIN ROUTES
// ===============================

// Get all reservations
router.get("/all", protect, adminOnly, getAllReservations);

// Approve / Reject / Fulfill
router.patch("/:id/status", protect, adminOnly, updateReservationStatus);

module.exports = router;
