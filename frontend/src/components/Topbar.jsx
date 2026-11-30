
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  ShieldCheck,
  Check,
  CheckCheck,
  Trash2,
  X,
  LoaderCircle,
  BellRing,
} from "lucide-react";
import api from "../utils/api";

export default function Topbar({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  const navigate = useNavigate();

  // Safe user data parsing
  let user = {};

  try {
    user = JSON.parse(
      localStorage.getItem("smartlib_user") || "{}"
    );
  } catch {
    user = {};
  }

  const name =
    user?.name ||
    user?.fullName ||
    "Administrator";

  const role = user?.role || "Admin";

  const normalizedRole = String(role).toLowerCase();

  const isStudent = normalizedRole === "student";

  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem("smartlib_token");

    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setNotificationLoading(true);
      setNotificationError("");

      const data = await api("/notifications/my");

      setNotifications(
        Array.isArray(data?.notifications)
          ? data.notifications
          : []
      );

      setUnreadCount(
        Number(data?.unreadCount) || 0
      );
    } catch (error) {
      console.error("FETCH NOTIFICATIONS ERROR:", error);

      setNotificationError(
        error?.message || "Unable to load notifications."
      );
    } finally {
      setNotificationLoading(false);
    }
  }, []);

  // Initial fetch and automatic refresh
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Mark one notification as read
  const handleMarkRead = async (id) => {
    const notification = notifications.find(
      (item) => item._id === id
    );

    if (!notification || notification.isRead) return;

    try {
      await api(`/notifications/${id}/read`, {
        method: "PUT",
      });

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("MARK READ ERROR:", error);

      setNotificationError(
        error?.message || "Unable to mark notification as read."
      );
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      await api("/notifications/read-all", {
        method: "PUT",
      });

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
      setNotificationError("");
    } catch (error) {
      console.error("MARK ALL READ ERROR:", error);

      setNotificationError(
        error?.message || "Unable to mark all notifications as read."
      );
    }
  };

  // Delete notification
  const handleDeleteNotification = async (id) => {
    const notification = notifications.find(
      (item) => item._id === id
    );

    try {
      await api(`/notifications/${id}`, {
        method: "DELETE",
      });

      setNotifications((prev) =>
        prev.filter((item) => item._id !== id)
      );

      if (notification && !notification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      setNotificationError("");
    } catch (error) {
      console.error("DELETE NOTIFICATION ERROR:", error);

      setNotificationError(
        error?.message || "Unable to delete notification."
      );
    }
  };

  // Open notification
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkRead(notification._id);
    }

    setNotificationOpen(false);

    if (notification.link) {
      navigate(notification.link);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("smartlib_token");
    localStorage.removeItem("smartlib_user");

    sessionStorage.clear();

    setProfileOpen(false);
    setNotificationOpen(false);

    setNotifications([]);
    setUnreadCount(0);

    navigate("/login", { replace: true });
  };

  // Format notification date
  const formatTime = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    return notificationDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Notification type styles
  const getNotificationStyle = (type) => {
    switch (type) {
      case "success":
        return "bg-emerald-100 text-emerald-600";

      case "warning":
      case "overdue":
        return "bg-amber-100 text-amber-600";

      case "reservation":
        return "bg-violet-100 text-violet-600";

      default:
        return "bg-indigo-100 text-indigo-600";
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">

      {/* LEFT SECTION */}
      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-violet-50 hover:text-violet-700 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-800 sm:text-base">
            {isStudent
              ? `Welcome, ${name}`
              : "Welcome to SmartLib AI"}
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            {isStudent
              ? "Explore books and manage your reading journey"
              : "Manage your library with ease"}
          </p>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* SEARCH */}
        <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition focus-within:border-violet-300 focus-within:bg-white md:flex">
          <Search size={16} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search anything..."
            aria-label="Search"
            className="w-32 bg-transparent pl-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 lg:w-44"
          />

          <kbd className="ml-2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
            /
          </kbd>
        </div>

        {/* NOTIFICATIONS */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => {
              const nextState = !notificationOpen;

              setNotificationOpen(nextState);
              setProfileOpen(false);

              if (nextState) {
                fetchNotifications();
              }
            }}
            aria-label="Notifications"
            aria-expanded={notificationOpen}
            className="relative rounded-xl p-2 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            title="Notifications"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[9px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl shadow-slate-200/70 sm:w-[390px]">

              {/* Notification Header */}
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Notifications
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      title="Mark all as read"
                      aria-label="Mark all as read"
                      className="rounded-lg p-2 text-violet-600 transition hover:bg-violet-50"
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div className="max-h-[420px] overflow-y-auto">

                {notificationLoading && notifications.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-400">
                    <LoaderCircle
                      size={25}
                      className="animate-spin"
                    />

                    <p className="mt-2 text-xs">
                      Loading notifications...
                    </p>
                  </div>
                ) : notificationError && notifications.length === 0 ? (
                  <div className="px-5 py-10 text-center">
                    <p className="text-sm font-medium text-rose-600">
                      {notificationError}
                    </p>

                    <button
                      type="button"
                      onClick={fetchNotifications}
                      className="mt-3 text-xs font-semibold text-violet-600 hover:text-violet-800"
                    >
                      Try again
                    </button>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center px-5 py-12 text-center">
                    <div className="rounded-full bg-violet-50 p-4">
                      <BellRing
                        size={25}
                        className="text-violet-400"
                      />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No notifications yet
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      You're all caught up!
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`group flex gap-3 border-b border-slate-50 px-4 py-3 transition hover:bg-slate-50 ${
                        !notification.isRead
                          ? "bg-violet-50/40"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                        className="flex min-w-0 flex-1 gap-3 text-left"
                      >
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${getNotificationStyle(
                            notification.type
                          )}`}
                        >
                          <Bell size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-xs font-bold text-slate-800">
                              {notification.title || "Notification"}
                            </p>

                            {!notification.isRead && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                            )}
                          </div>

                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                            {notification.message || ""}
                          </p>

                          <p className="mt-1.5 text-[10px] text-slate-400">
                            {formatTime(notification.createdAt)}
                          </p>
                        </div>
                      </button>

                      <div className="flex shrink-0 flex-col gap-1">
                        {!notification.isRead && (
                          <button
                            type="button"
                            onClick={() =>
                              handleMarkRead(notification._id)
                            }
                            title="Mark as read"
                            aria-label="Mark notification as read"
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                          >
                            <Check size={15} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteNotification(notification._id)
                          }
                          title="Delete notification"
                          aria-label="Delete notification"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Notification Footer */}
              {notifications.length > 0 && (
                <div className="border-t border-slate-100 p-3 text-center">
                  <button
                    type="button"
                    onClick={fetchNotifications}
                    disabled={notificationLoading}
                    className="text-xs font-semibold text-violet-600 transition hover:text-violet-800 disabled:opacity-50"
                  >
                    {notificationLoading
                      ? "Refreshing..."
                      : "Refresh Notifications"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* PROFILE DROPDOWN */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationOpen(false);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
              {initials || "AD"}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-xs font-semibold text-slate-700">
                {name}
              </p>

              <p className="text-[10px] capitalize text-slate-400">
                {role}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-slate-400 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60">

              {/* Profile Info */}
              <div className="border-b border-slate-100 bg-violet-50/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 font-bold text-violet-700">
                    {initials || "AD"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {name}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {user?.email || "SmartLib User"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-semibold capitalize text-violet-700">
                  <ShieldCheck size={12} />
                  {role}
                </div>
              </div>

              {/* Menu Options */}
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
                >
                  <User size={17} />
                  My Profile
                </button>

                {!isStudent && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/settings");
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
                  >
                    <Settings size={17} />
                    Settings
                  </button>
                )}
              </div>

              {/* Logout */}
              <div className="border-t border-slate-100 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
