
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  BookCheck,
  Clock,
  AlertCircle,
  IndianRupee,
  RefreshCw,
  ArrowRight,
  Sparkles,
  CalendarDays,
  BookmarkPlus,
  ClipboardList,
  GraduationCap,
  Library,
} from "lucide-react";

import api from "../utils/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const isOverdue = (borrow) => {
  if (borrow.status === "Overdue") return true;

  return (
    borrow.status === "Issued" &&
    borrow.dueDate &&
    new Date(borrow.dueDate) < new Date()
  );
};

export default function StudentDashboard() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("smartlib_user") || "{}");
  } catch {
    user = {};
  }

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api("/borrows/my");

      setBorrows(
        Array.isArray(response.borrows)
          ? response.borrows
          : Array.isArray(response.data?.borrows)
          ? response.data.borrows
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const currentlyIssued = borrows.filter(
    (borrow) => borrow.status === "Issued" && !isOverdue(borrow)
  );

  const overdueBooks = borrows.filter(isOverdue);

  const returnedBooks = borrows.filter(
    (borrow) => borrow.status === "Returned"
  );

  const pendingFine = borrows.reduce((total, borrow) => {
    if (!borrow.finePaid) {
      return total + Number(borrow.fineAmount || 0);
    }
    return total;
  }, 0);

  const stats = [
    {
      title: "Total Borrowed",
      value: borrows.length,
      icon: BookOpen,
      color: "bg-violet-100 text-violet-700",
      accent: "border-violet-200",
    },
    {
      title: "Currently Issued",
      value: currentlyIssued.length,
      icon: BookCheck,
      color: "bg-indigo-100 text-indigo-700",
      accent: "border-indigo-200",
    },
    {
      title: "Returned Books",
      value: returnedBooks.length,
      icon: GraduationCap,
      color: "bg-emerald-100 text-emerald-700",
      accent: "border-emerald-200",
    },
    {
      title: "Overdue Books",
      value: overdueBooks.length,
      icon: AlertCircle,
      color: "bg-rose-100 text-rose-700",
      accent: "border-rose-200",
    },
  ];

  const quickLinks = [
    {
      title: "My Borrowed Books",
      description: "Manage your borrowed books and due dates",
      icon: CalendarDays,
      color: "bg-violet-100 text-violet-700",
      link: "/my-borrowed-books",
    },
    {
      title: "AI Recommendations",
      description: "Discover books selected for your interests",
      icon: Sparkles,
      color: "bg-amber-100 text-amber-700",
      link: "/ai-recommendations",
    },
    {
      title: "Browse Books",
      description: "Explore and reserve library books",
      icon: BookmarkPlus,
      color: "bg-indigo-100 text-indigo-700",
      link: "/student-books",
    },
    {
      title: "My Reservations",
      description: "Track your reservation requests",
      icon: ClipboardList,
      color: "bg-pink-100 text-pink-700",
      link: "/my-reservations",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7fc] p-4 text-slate-800 sm:p-6 lg:p-7">

      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* WELCOME HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
          

            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {user.name?.split(" ")[0] || "Student"}!
              <span className="ml-2 inline-block">👋</span>
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's an overview of your library activities.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-xs font-bold text-purple-700 shadow-sm transition hover:border-purple-300 hover:bg-purple-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        {/* WELCOME BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-700 via-purple-600 to-violet-600 p-5 text-white shadow-lg shadow-purple-200/50 sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-100">
                <Sparkles size={13} />
                Your Learning Space
              </div>

              <h2 className="text-xl font-black sm:text-2xl">
                Keep Learning. Keep Growing.
              </h2>

              <p className="mt-2 max-w-lg text-xs leading-6 text-purple-100 sm:text-sm">
                Explore knowledge, discover new books and make every reading
                moment count with SmartLib AI.
              </p>
            </div>

            <Link
              to="/student-books"
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-xs font-bold text-purple-700 shadow-md transition hover:-translate-y-0.5 hover:bg-purple-50"
            >
              Explore Books
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="rounded-2xl border border-purple-100 bg-white p-12 text-center shadow-sm">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-purple-600"
            />
            <p className="mt-3 text-sm font-medium text-slate-500">
              Loading your dashboard...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
              <AlertCircle size={19} />
              {error}
            </div>

            <button
              onClick={fetchDashboard}
              className="mt-3 rounded-lg bg-white px-4 py-2 text-xs font-bold text-rose-700 shadow-sm transition hover:bg-rose-100"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* STATISTICS */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Library Overview
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your borrowing statistics at a glance
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className={`rounded-2xl border ${item.accent} bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-slate-500">
                            {item.title}
                          </p>

                          <h3 className="mt-3 text-3xl font-black text-slate-900">
                            {item.value}
                          </h3>
                        </div>

                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                          <Icon size={22} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* FINE + ACTIVITY */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

              {/* PENDING FINE */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-700 to-violet-600 p-6 text-white shadow-lg shadow-purple-200/50">
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[25px] border-white/10" />

                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <IndianRupee size={23} />
                  </div>

                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold">
                    PENDING FINE
                  </span>
                </div>

                <p className="relative z-10 mt-6 text-xs font-medium text-purple-100">
                  Outstanding library fine
                </p>

                <h3 className="relative z-10 mt-2 text-3xl font-black">
                  ₹{pendingFine.toLocaleString("en-IN")}
                </h3>

                <p className="relative z-10 mt-2 text-[10px] leading-5 text-purple-100">
                  Unpaid fines from your borrowing history.
                </p>
              </div>

              {/* CURRENT ACTIVITY */}
              <div className="rounded-2xl border border-purple-100 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-black text-slate-900">
                      Current Activity
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Your ongoing library activity
                    </p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                    <Clock size={20} />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-purple-100 bg-purple-50/70 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Active Books
                    </p>
                    <h3 className="mt-2 text-2xl font-black text-purple-700">
                      {currentlyIssued.length}
                    </h3>
                  </div>

                  <div className="rounded-xl border border-rose-100 bg-rose-50/70 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Overdue Books
                    </p>
                    <h3 className="mt-2 text-2xl font-black text-rose-600">
                      {overdueBooks.length}
                    </h3>
                  </div>
                </div>

                <Link
                  to="/my-borrowed-books"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-purple-700 transition hover:gap-3"
                >
                  View Borrowing Details
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* RECENT BORROWING */}
            <section className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Recent Borrowing Activity
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your latest library transactions
                  </p>
                </div>

                <Link
                  to="/my-borrowed-books"
                  className="inline-flex items-center gap-2 text-xs font-bold text-purple-700 hover:text-purple-900"
                >
                  View All
                  <ArrowRight size={15} />
                </Link>
              </div>

              {borrows.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-400">
                    <BookOpen size={28} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-800">
                    No Borrowing History
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    You haven't borrowed any books yet.
                  </p>

                  <Link
                    to="/student-books"
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-700"
                  >
                    Browse Books
                    <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="bg-[#faf9ff] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Book Details</th>
                        <th className="px-5 py-4">Issue Date</th>
                        <th className="px-5 py-4">Due Date</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Fine</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {borrows.slice(0, 5).map((borrow) => {
                        const overdue = isOverdue(borrow);

                        return (
                          <tr
                            key={borrow._id}
                            className="transition hover:bg-purple-50/40"
                          >
                            <td className="px-5 py-4">
                              <p className="text-xs font-bold text-slate-800">
                                {borrow.book?.title || "Book"}
                              </p>
                              <p className="mt-1 text-[10px] text-slate-500">
                                {borrow.book?.author || "Unknown Author"}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-xs text-slate-600">
                              {formatDate(borrow.issueDate)}
                            </td>

                            <td className="px-5 py-4 text-xs text-slate-600">
                              {formatDate(borrow.dueDate)}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold ${
                                  overdue
                                    ? "bg-rose-100 text-rose-700"
                                    : borrow.status === "Returned"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-purple-100 text-purple-700"
                                }`}
                              >
                                {overdue ? "Overdue" : borrow.status}
                              </span>
                            </td>

                            <td className="px-5 py-4 text-xs font-bold text-slate-700">
                              ₹{Number(borrow.fineAmount || 0)}
                              {Number(borrow.fineAmount || 0) > 0 && (
                                <p className={`mt-1 text-[10px] font-medium ${
                                  borrow.finePaid
                                    ? "text-emerald-600"
                                    : "text-rose-500"
                                }`}>
                                  {borrow.finePaid ? "Paid" : "Unpaid"}
                                </p>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* QUICK ACCESS */}
            <section>
              <div className="mb-4">
                <h2 className="text-base font-black text-slate-900">
                  Quick Access
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Everything you need, just one click away
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {quickLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      to={item.link}
                      className="group flex items-center justify-between rounded-2xl border border-purple-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-md"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                          <Icon size={22} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-[11px] leading-5 text-slate-500">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        size={18}
                        className="ml-2 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-purple-600"
                      />
                    </Link>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
