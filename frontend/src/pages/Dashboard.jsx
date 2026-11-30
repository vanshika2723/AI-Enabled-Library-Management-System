
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  BookMarked,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
  Clock,
  CheckCircle2,
  UserPlus,
  Plus,
  Sparkles,
  RefreshCw,
  Wallet,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";";

const colorStyles = {
  blue: "bg-blue-100 text-blue-600",
  violet: "bg-violet-100 text-violet-600",
  emerald: "bg-emerald-100 text-emerald-600",
  rose: "bg-rose-100 text-rose-600",
  amber: "bg-amber-100 text-amber-600",
};

const formatTimeAgo = (dateValue) => {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;

  return date.toLocaleDateString();
};

const getWeekDays = (borrows) => {
  const today = new Date();
  const day = today.getDay();
  const mondayOffset = day === 0 ? 6 : day - 1;

  const monday = new Date(today);
  monday.setDate(today.getDate() - mondayOffset);
  monday.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const currentDate = new Date(monday);
    currentDate.setDate(monday.getDate() + index);

    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() + 1);

    const issued = borrows.filter((borrow) => {
      const issueDate = new Date(borrow.issueDate);
      return issueDate >= currentDate && issueDate < nextDate;
    }).length;

    const returned = borrows.filter((borrow) => {
      if (!borrow.returnDate) return false;

      const returnDate = new Date(borrow.returnDate);
      return returnDate >= currentDate && returnDate < nextDate;
    }).length;

    return {
      day: currentDate.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      issued,
      returned,
    };
  });
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    totalBooks: 0,
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    currentlyIssued: 0,
    overdueBooks: 0,
    returnedBooks: 0,
    totalBorrowed: 0,
    totalFine: 0,
    pendingFine: 0,
    weeklyActivity: [],
    recentActivities: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboardData = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setRefreshing(true);
    }

    try {
      setError("");

      const token = localStorage.getItem("smartlib_token");

      if (!token) {
        throw new Error("Login session not found. Please login again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const requests = await Promise.all([
        fetch(`${API_URL}/books?limit=1`),
        fetch(`${API_URL}/students`, { headers }),
        fetch(`${API_URL}/borrows/stats`, { headers }),
        fetch(`${API_URL}/borrows?limit=100`, { headers }),
      ]);

      const endpoints = [
        "Books",
        "Students",
        "Borrow statistics",
        "Borrow records",
      ];

      for (let i = 0; i < requests.length; i++) {
        if (!requests[i].ok) {
          if (requests[i].status === 401 || requests[i].status === 403) {
            throw new Error(
              `${endpoints[i]} API access denied. Please check your login session.`
            );
          }

          throw new Error(
            `${endpoints[i]} API failed with status ${requests[i].status}`
          );
        }
      }

      const [booksData, studentsData, statsData, borrowsData] =
        await Promise.all(requests.map((response) => response.json()));

      if (
        booksData.success === false ||
        studentsData.success === false
      ) {
        throw new Error("Unable to load dashboard data.");
      }

      const borrows = Array.isArray(borrowsData.borrows)
        ? borrowsData.borrows
        : [];

      const students = Array.isArray(studentsData.students)
        ? studentsData.students
        : [];

      const weeklyActivity = getWeekDays(borrows);

      // Real recent activities from database records
      const borrowActivities = borrows.map((borrow) => {
        const isReturned = borrow.status === "Returned";
        const isOverdue = borrow.status === "Overdue";

        const studentName =
          borrow.student?.name || "Unknown student";

        const bookTitle =
          borrow.book?.title || "Unknown book";

        return {
          id: borrow._id,
          title: isReturned
            ? "Book returned"
            : isOverdue
              ? "Book overdue"
              : "Book issued",
          detail: `${studentName} · ${bookTitle}`,
          date: isReturned
            ? borrow.returnDate
            : borrow.issueDate,
          icon: isReturned
            ? CheckCircle2
            : isOverdue
              ? AlertTriangle
              : BookMarked,
          color: isReturned
            ? "emerald"
            : isOverdue
              ? "rose"
              : "violet",
        };
      });

      const studentActivities = students.map((student) => ({
        id: student._id,
        title: "New student registered",
        detail: student.name || student.email || "New student",
        date: student.createdAt,
        icon: UserPlus,
        color: "blue",
      }));

      const recentActivities = [
        ...borrowActivities,
        ...studentActivities,
      ]
        .filter((activity) => activity.date)
        .sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        )
        .slice(0, 5);

      setDashboardData({
        totalBooks: booksData.totalBooks || 0,
        totalStudents: studentsData.totalStudents || 0,
        activeStudents: studentsData.activeStudents || 0,
        inactiveStudents: studentsData.inactiveStudents || 0,
        currentlyIssued: statsData.currentlyIssued || 0,
        overdueBooks: statsData.overdueBooks || 0,
        returnedBooks: statsData.returnedBooks || 0,
        totalBorrowed: statsData.totalBorrowed || 0,
        totalFine: statsData.totalFine || 0,
        pendingFine: statsData.pendingFine || 0,
        weeklyActivity,
        recentActivities,
      });

      setLastUpdated(new Date());
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const stats = [
    {
      title: "Books Collection",
      value: dashboardData.totalBooks,
      change: "Total books in library",
      icon: BookOpen,
      color: "blue",
      path: "/books",
    },
    {
      title: "Registered Students",
      value: dashboardData.totalStudents,
      change: `${dashboardData.activeStudents} active students`,
      icon: Users,
      color: "violet",
      path: "/students",
    },
    {
      title: "Books Issued",
      value: dashboardData.currentlyIssued,
      change: "Currently borrowed",
      icon: BookMarked,
      color: "emerald",
      path: "/borrow-management",
    },
    {
      title: "Overdue Returns",
      value: dashboardData.overdueBooks,
      change: "Needs attention",
      icon: AlertTriangle,
      color: "rose",
      path: "/returns-overdue",
    },
  ];

  const maxActivity = Math.max(
    1,
    ...dashboardData.weeklyActivity.flatMap((item) => [
      item.issued,
      item.returned,
    ])
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">
              Dashboard
            </h1>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
              LIVE DATA
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here's what's happening in your library today.
          </p>

          {lastUpdated && (
            <p className="mt-1 text-xs text-slate-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => navigate("/borrow-management")}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
          >
            <Plus size={18} />
            Issue a Book
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-rose-700">
            <AlertTriangle size={18} />
            {error}
          </div>

          <button
            onClick={() => fetchDashboardData(true)}
            className="text-sm font-bold text-rose-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.title}
              onClick={() => navigate(stat.path)}
              className="group rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-3 ${colorStyles[stat.color]}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-300 transition group-hover:text-violet-600"
                />
              </div>

              <p className="mt-4 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-800">
                {loading ? "..." : stat.value.toLocaleString("en-IN")}
              </h2>

              <p className="mt-2 text-xs font-medium text-slate-500">
                {stat.change}
              </p>
            </button>
          );
        })}
      </div>

      {/* Additional Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Returned Books",
            value: dashboardData.returnedBooks,
            icon: CheckCircle2,
            color: "emerald",
          },
          {
            title: "Total Borrow Records",
            value: dashboardData.totalBorrowed,
            icon: BookMarked,
            color: "violet",
          },
          {
            title: "Pending Fines",
            value: `₹${dashboardData.pendingFine.toLocaleString("en-IN")}`,
            icon: Wallet,
            color: "rose",
          },
          {
            title: "Inactive Students",
            value: dashboardData.inactiveStudents,
            icon: Users,
            color: "amber",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.title}
                </p>

                <div className={`rounded-lg p-2 ${colorStyles[item.color]}`}>
                  <Icon size={18} />
                </div>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-slate-800">
                {loading ? "..." : item.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Chart + Activities */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Weekly Chart */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Weekly Library Activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Actual issue and return records for this week
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                Issued
              </div>

              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                Returned
              </div>
            </div>
          </div>

          <div className="mt-8 flex h-64 items-end justify-between gap-2 border-b border-slate-100 pb-2">
            {dashboardData.weeklyActivity.map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full items-end justify-center gap-1.5">
                  <div
                    title={`Issued: ${item.issued}`}
                    style={{
                      height: `${(item.issued / maxActivity) * 100}%`,
                      minHeight: item.issued ? "4px" : "0px",
                    }}
                    className="w-[35%] max-w-7 rounded-t-md bg-violet-500 transition-all"
                  />

                  <div
                    title={`Returned: ${item.returned}`}
                    style={{
                      height: `${(item.returned / maxActivity) * 100}%`,
                      minHeight: item.returned ? "4px" : "0px",
                    }}
                    className="w-[35%] max-w-7 rounded-t-md bg-emerald-400 transition-all"
                  />
                </div>

                <span className="text-xs text-slate-400">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 rounded-xl bg-violet-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-violet-700">
              <Sparkles size={16} />
              <span>Library activity overview</span>
            </div>

            <span className="text-xs font-medium text-violet-600">
              Latest 100 borrow records
            </span>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">
              Recent Activity
            </h2>

            <Clock size={18} className="text-slate-400" />
          </div>

          <div className="mt-5 space-y-5">
            {loading ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Loading activities...
              </p>
            ) : dashboardData.recentActivities.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No recent activities found.
              </p>
            ) : (
              dashboardData.recentActivities.map((activity) => {
                const Icon = activity.icon;

                return (
                  <div
                    key={`${activity.id}-${activity.title}`}
                    className="flex gap-3"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colorStyles[activity.color]}`}
                    >
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-700">
                        {activity.title}
                      </p>

                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {activity.detail}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatTimeAgo(activity.date)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            onClick={() => navigate("/reports")}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            View Reports
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">
          Quick Actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Quickly access important library sections
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Manage Books",
              description: "Add or update books",
              icon: BookOpen,
              path: "/books",
              color: "blue",
            },
            {
              title: "Manage Students",
              description: "View student directory",
              icon: Users,
              path: "/students",
              color: "violet",
            },
            {
              title: "Borrow Management",
              description: "Issue and track books",
              icon: BookMarked,
              path: "/borrow-management",
              color: "emerald",
            },
            {
              title: "Overdue Books",
              description: "Review pending returns",
              icon: AlertTriangle,
              path: "/returns-overdue",
              color: "rose",
            },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.title}
                onClick={() => navigate(action.path)}
                className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 text-left transition hover:border-violet-200 hover:bg-violet-50/50"
              >
                <div
                  className={`rounded-xl p-3 ${colorStyles[action.color]}`}
                >
                  <Icon size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700">
                    {action.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {action.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        SmartLib AI · Live Library Dashboard
      </p>
    </div>
  );
}
