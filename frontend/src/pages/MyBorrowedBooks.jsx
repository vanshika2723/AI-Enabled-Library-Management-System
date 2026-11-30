
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  CalendarDays,
  IndianRupee,
  Library,
  Search,
} from "lucide-react";

import api from "../utils/api";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Issued":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Returned":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Overdue":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-gray-50 text-gray-600 border-gray-200";
  }
};

function MyBorrowedBooks() {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchMyBorrows = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api("/borrows/my");
      setBorrows(response.borrows || []);
    } catch (err) {
      setError(err.message || "Unable to load borrowed books.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyBorrows();
  }, [fetchMyBorrows]);

  const stats = useMemo(() => ({
    total: borrows.length,
    issued: borrows.filter((b) => b.status === "Issued").length,
    returned: borrows.filter((b) => b.status === "Returned").length,
    overdue: borrows.filter((b) => b.status === "Overdue").length,
    pendingFine: borrows
      .filter((b) => !b.finePaid)
      .reduce((sum, b) => sum + Number(b.fineAmount || 0), 0),
  }), [borrows]);

  const filteredBorrows = useMemo(() => {
    return borrows.filter((borrow) => {
      const title = borrow.book?.title || "";
      const author = borrow.book?.author || "";

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        author.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || borrow.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [borrows, search, statusFilter]);

  const statCards = [
    {
      title: "Total Borrowed",
      value: stats.total,
      icon: Library,
      color: "bg-purple-100 text-purple-700",
      accent: "border-l-purple-600",
    },
    {
      title: "Currently Issued",
      value: stats.issued,
      icon: BookOpen,
      color: "bg-indigo-100 text-indigo-700",
      accent: "border-l-indigo-500",
    },
    {
      title: "Returned Books",
      value: stats.returned,
      icon: CheckCircle,
      color: "bg-emerald-100 text-emerald-700",
      accent: "border-l-emerald-500",
    },
    {
      title: "Overdue Books",
      value: stats.overdue,
      icon: AlertCircle,
      color: "bg-rose-100 text-rose-700",
      accent: "border-l-rose-500",
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9ff] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-semibold tracking-wide text-purple-700">
              STUDENT LIBRARY
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              My Borrowed Books
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Track your issued books, returns, due dates and fines.
            </p>
          </div>

          <button
            onClick={fetchMyBorrows}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className={`rounded-2xl border border-gray-100 border-l-4 ${card.accent} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-gray-900">
                      {card.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Fine Summary */}
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-amber-600 shadow-sm">
              <IndianRupee size={22} />
            </div>

            <div>
              <p className="text-sm font-semibold text-amber-800">
                Pending Fine
              </p>
              <h2 className="text-2xl font-bold text-amber-900">
                ₹{stats.pendingFine}
              </h2>
            </div>
          </div>

          <p className="text-xs text-amber-700">
            Fine information is updated when your book is returned.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search by book title or author..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            >
              <option value="All">All Status</option>
              <option value="Issued">Issued</option>
              <option value="Returned">Returned</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Loading and Records */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-20 shadow-sm">
            <RefreshCw className="animate-spin text-purple-700" size={32} />
            <p className="mt-3 text-sm text-gray-500">
              Loading your borrowed books...
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="font-bold text-gray-900">
                Borrowing History
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredBorrows.length} record(s) found
              </p>
            </div>

            {filteredBorrows.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                <div className="rounded-full bg-purple-50 p-5 text-purple-700">
                  <BookOpen size={35} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-gray-800">
                  No Borrowed Books Found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-gray-500">
                  {borrows.length === 0
                    ? "You have not borrowed any books yet."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-left">
                    <thead className="bg-[#f5f3ff] text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-5 py-4">Book Details</th>
                        <th className="px-5 py-4">Issue Date</th>
                        <th className="px-5 py-4">Due Date</th>
                        <th className="px-5 py-4">Return Date</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Fine</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredBorrows.map((borrow) => (
                        <tr
                          key={borrow._id}
                          className="transition hover:bg-purple-50/40"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-900">
                              {borrow.book?.title || "Book unavailable"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {borrow.book?.author || "Unknown author"}
                            </p>
                            {borrow.book?.isbn && (
                              <p className="mt-1 text-xs text-gray-400">
                                ISBN: {borrow.book.isbn}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {formatDate(borrow.issueDate)}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {formatDate(borrow.dueDate)}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600">
                            {formatDate(borrow.returnDate)}
                          </td>

                          <td className="px-5 py-4">
                            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(borrow.status)}`}>
                              {borrow.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-800">
                              ₹{borrow.fineAmount || 0}
                            </p>

                            {borrow.fineAmount > 0 && (
                              <p className={`mt-1 text-xs ${borrow.finePaid ? "text-emerald-600" : "text-rose-600"}`}>
                                {borrow.finePaid ? "Paid" : "Pending"}
                              </p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="grid gap-4 p-4 lg:hidden">
                  {filteredBorrows.map((borrow) => (
                    <div
                      key={borrow._id}
                      className="rounded-xl border border-gray-100 p-4 transition hover:border-purple-200 hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-gray-900">
                            {borrow.book?.title || "Book unavailable"}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">
                            {borrow.book?.author || "Unknown author"}
                          </p>
                        </div>

                        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(borrow.status)}`}>
                          {borrow.status}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-400">Issue Date</p>
                          <p className="mt-1 font-medium text-gray-700">
                            {formatDate(borrow.issueDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Due Date</p>
                          <p className="mt-1 font-medium text-gray-700">
                            {formatDate(borrow.dueDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Return Date</p>
                          <p className="mt-1 font-medium text-gray-700">
                            {formatDate(borrow.returnDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400">Fine</p>
                          <p className="mt-1 font-semibold text-gray-800">
                            ₹{borrow.fineAmount || 0}
                            {borrow.fineAmount > 0 && (
                              <span className="ml-1 text-xs text-gray-500">
                                ({borrow.finePaid ? "Paid" : "Pending"})
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-gray-400">
          <CalendarDays size={15} />
          Keep track of your due dates to avoid late return fines.
        </div>
      </div>
    </div>
  );
}

export default MyBorrowedBooks;
