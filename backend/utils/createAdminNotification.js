const User = require("../models/User");
const Notification = require("../models/Notification");

const createAdminNotification = async ({
  title,
  message,
  type = "info",
  link = "/admin/dashboard",
}) => {
  try {
    const admins = await User.find({
      role: "admin",
      isActive: true,
    }).select("_id");

    if (!admins.length) {
      console.log("No active admin found for notification.");
      return;
    }

    const notifications = admins.map((admin) => ({
      recipient: admin._id,
      title,
      message,
      type,
      link,
    }));

    await Notification.insertMany(notifications);
  } catch (error) {
    console.error("ADMIN NOTIFICATION ERROR:", error);
  }
};

module.exports = createAdminNotification;