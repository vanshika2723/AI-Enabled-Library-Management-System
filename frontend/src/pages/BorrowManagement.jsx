
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  RotateCcw,
  AlertCircle,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  IndianRupee,
  Clock,
  CheckCircle2,
  Filter,
  RefreshCw,
  Undo2,
  Wallet,
  ArrowUpRight,
  Library,
  XCircle,
} from "lucide-react";
import api from "../utils/api";

const statusConfig = {
  Issued: {
    color: "bg-blue-50 text-blue-700 ring-blue-200",
    dot: "bg-blue-500",
  },
  Returned: {
    color: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  Overdue: {
    color: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function StatCard({ title, value, description, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`rounded-2xl p-3.5 transition-transform duration-300 group-hover:scale-110 ${iconBg}`}
        >
          <Icon size={22} className={iconColor} />
        </div>
      </div>
    </div>
  );
}

function MiniStat({ title, value, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md">
      <div className={`rounded-xl p-3 ${iconBg}`}>
        <Icon size={21} className={iconColor} />
      </div>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <h3 className="mt-1 text-xl font-bold text-slate-900">{value}</h3>
      </div>
    </div>
  );
}

export default function BorrowManagement() {
  const navigate = useNavigate();

  const [borrowRecords, setBorrowRecords] = useState([]);
  const [borrowStats, setBorrowStats] = useState({
    totalBorrowed: 0,
    currentlyIssued: 0,
    returnedBooks: 0,
    overdueBooks: 0,
    totalFine: 0,
    pendingFine: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const pageSize = 5;

  const loadData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      try {
        await api("/borrows/update-overdue", {
          method: "PUT",
        });
      } catch (overdueError) {
        console.warn("Overdue status update:", overdueError.message);
      }

      const [recordsResponse, statsResponse] = await Promise.all([
        api("/borrows?limit=100"),
        api("/borrows/stats"),
      ]);

      setBorrowRecords(recordsResponse.borrows || []);

      setBorrowStats({
        totalBorrowed: statsResponse.totalBorrowed || 0,
        currentlyIssued: statsResponse.currentlyIssued || 0,
        returnedBooks: statsResponse.returnedBooks || 0,
        overdueBooks: statsResponse.overdueBooks || 0,
        totalFine: statsResponse.totalFine || 0,
        pendingFine: statsResponse.pendingFine || 0,
      });
    } catch (err) {
      setError(err.message || "Unable to load borrow records.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadData]);

  const filteredRecords = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return borrowRecords.filter((record) => {
      const studentName = record.student?.name || "";
      const studentId = record.student?.studentId || "";
      const bookTitle = record.book?.title || "";
      const author = record.book?.author || "";
      const borrowId = record._id || "";

      const matchesSearch = [
        studentName,
        studentId,
        bookTitle,
        author,
        borrowId,
      ].some((value) => String(value).toLowerCase().includes(searchText));

      const matchesStatus =
        statusFilter === "All" || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [borrowRecords, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / pageSize)
  );

  const safePage = Math.min(page, totalPages);

  const currentRecords = filteredRecords.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const activeBorrowers = useMemo(() => {
    const studentIds = borrowRecords
      .filter((record) => ["Issued", "Overdue"].includes(record.status))
      .map((record) => record.student?._id)
      .filter(Boolean);

    return new Set(studentIds).size;
  }, [borrowRecords]);

  const returnRate =
    borrowStats.totalBorrowed > 0
      ? (
          (borrowStats.returnedBooks / borrowStats.totalBorrowed) *
          100
        ).toFixed(1)
      : "0.0";

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleReturn = async (borrowId) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this book as returned?"
    );

    if (!confirmed) return;

    try {
      setActionId(borrowId);
      setError("");
      setSuccess("");

      const response = await api(`/borrows/return/${borrowId}`, {
        method: "PUT",
      });

      setSuccess(response.message || "Book returned successfully.");

      await loadData(false);
    } catch (err) {
      setError(err.message || "Failed to return book.");
    } finally {
      setActionId(null);
    }
  };

  const handlePayFine = async (borrowId) => {
    const confirmed = window.confirm(
      "Confirm that this fine has been paid?"
    );

    if (!confirmed) return;

    try {
      setActionId(borrowId);
      setError("");
      setSuccess("");

      const response = await api(`/borrows/pay-fine/${borrowId}`, {
        method: "PUT",
      });

      setSuccess(response.message || "Fine marked as paid.");

      await loadData(false);
    } catch (err) {
      setError(err.message || "Failed to update fine payment.");
    } finally {
      setActionId(null);
    }
  };

  const stats = [
    {
      title: "Total Borrowed",
      value: borrowStats.totalBorrowed,
      description: "All-time borrow records",
      icon: BookOpen,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "Currently Issued",
      value: borrowStats.currentlyIssued,
      description: "Books currently with students",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Returned Books",
      value: borrowStats.returnedBooks,
      description: "Successfully returned",
      icon: RotateCcw,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Overdue Books",
      value: borrowStats.overdueBooks,
      description: "Need immediate attention",
      icon: AlertCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
              <Library size={16} />
              <span>Library</span>
              <span>/</span>
              <span className="font-medium text-violet-600">
                Borrow Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Borrow Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage book issues, returns, overdue records and student fines.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => loadData(false)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => navigate("/books")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700"
            >
              <Plus size={18} />
              Issue New Book
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p className="flex-1">{error}</p>
            <button onClick={() => setError("")} type="button">
              <XCircle size={18} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p className="flex-1">{success}</p>
            <button onClick={() => setSuccess("")} type="button">
              <XCircle size={18} />
            </button>
          </div>
        )}

        {/* Main Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MiniStat
            title="Active Borrowers"
            value={activeBorrowers}
            icon={Clock}
            iconBg="bg-amber-50"
            iconColor="text-amber-600"
          />

          <MiniStat
            title="Pending Fines"
            value={formatCurrency(borrowStats.pendingFine)}
            icon={IndianRupee}
            iconBg="bg-rose-50"
            iconColor="text-rose-600"
          />

          <MiniStat
            title="Return Rate"
            value={`${returnRate}%`}
            icon={CheckCircle2}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
          />
        </div>

        {/* Records Section */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

          {/* Table Header */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Borrow Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage live book transactions
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search student, book, ID..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50 sm:w-64"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => handleFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-50 sm:w-40"
                >
                  <option value="All">All Status</option>
                  <option value="Issued">Issued</option>
                  <option value="Returned">Returned</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead>
                <tr className="bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Borrow ID</th>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Book Details</th>
                  <th className="px-5 py-4">Issue Date</th>
                  <th className="px-5 py-4">Due Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Fine</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-5 py-20 text-center">
                      <RefreshCw
                        size={26}
                        className="mx-auto animate-spin text-violet-600"
                      />
                      <p className="mt-3 text-sm font-medium text-slate-600">
                        Loading borrow records...
                      </p>
                    </td>
                  </tr>
                ) : (
                  <>
                    {currentRecords.map((record) => {
                      const status =
                        statusConfig[record.status] || statusConfig.Issued;

                      const studentName =
                        record.student?.name || "Unknown Student";

                      const studentCode =
                        record.student?.studentId || "Not assigned";

                      const bookTitle =
                        record.book?.title || "Unknown Book";

                      const author =
                        record.book?.author || "Unknown Author";

                      const borrowId = record._id;

                      const initials = studentName
                        .split(" ")
                        .filter(Boolean)
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                      const isBusy = actionId === borrowId;

                      return (
                        <tr
                          key={borrowId}
                          className="transition duration-200 hover:bg-violet-50/30"
                        >
                          <td className="whitespace-nowrap px-5 py-4">
                            <span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-bold text-violet-700">
                              BR-{String(borrowId).slice(-6).toUpperCase()}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                                {initials || "ST"}
                              </div>

                              <div>
                                <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                                  {studentName}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {studentCode}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                              {bookTitle}
                            </p>
                            <p className="mt-1 whitespace-nowrap text-xs text-slate-500">
                              {author}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays
                                size={14}
                                className="text-slate-400"
                              />
                              {formatDate(record.issueDate)}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                            {formatDate(record.dueDate)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold ring-1 ring-inset ${status.color}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                              />
                              {record.status}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4">
                            {record.fineAmount > 0 ? (
                              <div>
                                <span className="text-sm font-bold text-rose-600">
                                  {formatCurrency(record.fineAmount)}
                                </span>
                                <p
                                  className={`mt-1 text-xs font-medium ${
                                    record.finePaid
                                      ? "text-emerald-600"
                                      : "text-rose-500"
                                  }`}
                                >
                                  {record.finePaid ? "Paid" : "Pending"}
                                </p>
                              </div>
                            ) : (
                              <span className="text-sm text-slate-400">
                                —
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex min-w-[150px] flex-col gap-2">
                              {record.status !== "Returned" && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleReturn(borrowId)}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                                >
                                  <Undo2 size={14} />
                                  {isBusy ? "Processing..." : "Return Book"}
                                </button>
                              )}

                              {record.fineAmount > 0 &&
                                !record.finePaid && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handlePayFine(borrowId)}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                                  >
                                    <Wallet size={14} />
                                    Pay Fine
                                  </button>
                                )}

                              {record.status === "Returned" &&
                                (!record.fineAmount || record.finePaid) && (
                                  <span className="text-center text-xs text-slate-400">
                                    No action needed
                                  </span>
                                )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {currentRecords.length === 0 && (
                      <tr>
                        <td colSpan="8" className="px-5 py-20 text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                            <Search
                              size={23}
                              className="text-slate-400"
                            />
                          </div>

                          <p className="mt-4 font-semibold text-slate-700">
                            No records found
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {borrowRecords.length === 0
                              ? "No book borrowing transactions are available yet."
                              : "Try changing your search or status filter."}
                          </p>
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredRecords.length === 0
                  ? 0
                  : (safePage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-bold text-slate-800">
                {Math.min(safePage * pageSize, filteredRecords.length)}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {filteredRecords.length}
              </span>{" "}
              records
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1 || loading}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-xl text-sm font-bold transition ${
                      safePage === p
                        ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                        : "border border-slate-200 text-slate-600 hover:bg-violet-50"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages || loading}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs font-medium tracking-wide text-slate-400">
          SmartLib AI · Live Borrow Management
        </p>
      </div>
    </div>
  );
}
