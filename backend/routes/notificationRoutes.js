
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

// Get logged-in user's notifications
router.get("/my", protect, getMyNotifications);

// Mark all notifications as read
router.put("/read-all", protect, markAllNotificationsRead);

// Mark one notification as read
router.put("/:id/read", protect, markNotificationRead);

// Delete one notification
router.delete("/:id", protect, deleteNotification);

module.exports = router;
