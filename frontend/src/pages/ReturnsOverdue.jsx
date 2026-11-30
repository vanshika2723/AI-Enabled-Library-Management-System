
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  IndianRupee,
  Search,
  BookOpen,
  User,
  CircleCheck,
  RefreshCw,
  CalendarDays,
  LoaderCircle,
  XCircle,
  RotateCcw,
} from "lucide-react";
import api from "../utils/api";

const filterOptions = ["All", "Overdue", "Due Today", "Issued", "Returned"];

const getDateKey = (date) => {
  if (!date) return "";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getLateDays = (dueDate, returnDate = null) => {
  if (!dueDate) return 0;

  const due = new Date(dueDate);
  const end = returnDate ? new Date(returnDate) : new Date();

  if (Number.isNaN(due.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }

  due.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  return Math.max(0, Math.floor((end - due) / 86400000));
};

const getRecordStatus = (record) => {
  if (record.status === "Returned") return "Returned";
  if (record.status === "Overdue") return "Overdue";

  if (record.status === "Issued") {
    const today = getDateKey(new Date());
    const dueDate = getDateKey(record.dueDate);

    if (dueDate && dueDate < today) return "Overdue";
    if (dueDate && dueDate === today) return "Due Today";
  }

  return record.status || "Issued";
};

const statusStyles = {
  Overdue: "border-rose-100 bg-rose-50 text-rose-600",
  "Due Today": "border-amber-100 bg-amber-50 text-amber-600",
  Issued: "border-violet-100 bg-violet-50 text-violet-600",
  Returned: "border-emerald-100 bg-emerald-50 text-emerald-600",
};

export default function ReturnsOverdue() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [returningId, setReturningId] = useState(null);
  const [error, setError] = useState("");

  const loadingRef = useRef(false);

  // Load all borrowing records, including additional pages.
  const loadData = useCallback(async (showLoader = false) => {
    if (loadingRef.current) return;

    loadingRef.current = true;

    try {
      if (showLoader) setRefreshing(true);
      setError("");

      // Update overdue statuses before loading records.
      await api("/borrows/update-overdue", {
        method: "PUT",
      });

      const [firstResponse, statsResponse] = await Promise.all([
        api("/borrows?page=1&limit=100"),
        api("/borrows/stats"),
      ]);

      const allRecords = firstResponse.borrows || [];
      const totalPages = Number(firstResponse.totalPages || 1);

      if (totalPages > 1) {
        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            api(`/borrows?page=${index + 2}&limit=100`)
          )
        );

        remainingPages.forEach((response) => {
          allRecords.push(...(response.borrows || []));
        });
      }

      setRecords(allRecords);
      setStats(statsResponse || {});
    } catch (err) {
      console.error("Returns page error:", err);
      setError(
        err.message || "Unable to load borrowing records. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadData]);

  const processedRecords = useMemo(() => {
    return records.map((record) => {
      const status = getRecordStatus(record);

      return {
        ...record,
        displayStatus: status,
        studentName: record.student?.name || "Unknown Student",
        studentId: record.student?.studentId || "-",
        bookTitle: record.book?.title || "Unknown Book",
        lateDays: getLateDays(
          record.dueDate,
          record.returnDate || null
        ),
        fine: Number(record.fineAmount || 0),
      };
    });
  }, [records]);

  const todayCount = processedRecords.filter(
    (record) => record.displayStatus === "Due Today"
  ).length;

  const overdueCount = processedRecords.filter(
    (record) => record.displayStatus === "Overdue"
  ).length;

  const returnedCount =
    stats.returnedBooks ??
    processedRecords.filter(
      (record) => record.displayStatus === "Returned"
    ).length;

  const pendingFine = Number(
    stats.pendingFine ??
      processedRecords
        .filter((record) => record.fine > 0 && !record.finePaid)
        .reduce((sum, record) => sum + record.fine, 0)
  );

  const filteredRecords = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return processedRecords.filter((record) => {
      const matchesSearch = [
        record.studentName,
        record.studentId,
        record.bookTitle,
        record._id,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

      const matchesFilter =
        filter === "All" || record.displayStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [processedRecords, search, filter]);

  const handleReturn = async (record) => {
    const confirmed = window.confirm(
      `Confirm return of "${record.bookTitle}" by ${record.studentName}?`
    );

    if (!confirmed) return;

    try {
      setReturningId(record._id);
      setError("");

      await api(`/borrows/return/${record._id}`, {
        method: "PUT",
      });

      await loadData(true);
      window.alert("Book returned successfully!");
    } catch (err) {
      console.error("Return error:", err);
      setError(err.message || "Unable to return this book.");
    } finally {
      setReturningId(null);
    }
  };

  const statCards = [
    {
      title: "Overdue Books",
      value: overdueCount,
      icon: AlertTriangle,
      color: "bg-rose-50 text-rose-600",
      note: "Requires attention",
    },
    {
      title: "Due Today",
      value: todayCount,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      note: "Return deadline today",
    },
    {
      title: "Returned Books",
      value: returnedCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      note: "Successfully returned",
    },
    {
      title: "Pending Fines",
      value: `₹${pendingFine.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "bg-violet-50 text-violet-600",
      note: "Outstanding fine amount",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle
          className="animate-spin text-violet-600"
          size={35}
        />
        <p className="text-sm font-medium text-slate-500">
          Loading return records...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-800">
              Returns & Overdue
            </h1>

            <span className="rounded-full border border-violet-100 bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-600">
              LIVE
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor book returns, overdue records and outstanding fines.
          </p>
        </div>

        <button
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
          <XCircle
            className="mt-0.5 shrink-0 text-rose-500"
            size={19}
          />

          <div className="flex-1">
            <p className="text-sm font-semibold text-rose-700">
              Something went wrong
            </p>
            <p className="mt-1 text-xs text-rose-600">{error}</p>
          </div>

          <button
            onClick={() => loadData(true)}
            className="text-xs font-semibold text-rose-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`mb-4 inline-flex rounded-xl p-3 ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-800">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {stat.note}
              </p>
            </div>
          );
        })}
      </div>

      {/* Overdue Alert */}
      {overdueCount > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4">
          <div className="rounded-lg bg-white p-2 text-rose-500">
            <AlertTriangle size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-rose-700">
              {overdueCount} overdue{" "}
              {overdueCount === 1 ? "book needs" : "books need"} attention
            </p>

            <p className="mt-1 text-xs text-rose-600">
              Contact students and collect outstanding books and fines.
            </p>
          </div>
        </div>
      )}

      {/* Borrowing Records */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-800">
                Borrowing Records
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage due dates, returns and borrowing status.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-600">
              {filteredRecords.length} Records
            </span>
          </div>

          {/* Search */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student, book or borrow ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => setFilter(option)}
                  className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    filter === option
                      ? "bg-violet-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Borrow ID</th>
                <th className="px-5 py-4 font-semibold">Student / Book</th>
                <th className="px-5 py-4 font-semibold">Issue Date</th>
                <th className="px-5 py-4 font-semibold">Due Date</th>
                <th className="px-5 py-4 font-semibold">Late Days</th>
                <th className="px-5 py-4 font-semibold">Fine</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((record) => (
                <tr
                  key={record._id}
                  className="transition hover:bg-violet-50/30"
                >
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-600">
                      {String(record._id).slice(-8).toUpperCase()}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-violet-50 p-2 text-violet-600">
                        <User size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {record.studentName}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <BookOpen size={12} />
                          {record.bookTitle}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          {record.studentId}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      {formatDate(record.issueDate)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-semibold ${
                        record.displayStatus === "Overdue"
                          ? "text-rose-600"
                          : "text-slate-600"
                      }`}
                    >
                      {formatDate(record.dueDate)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-semibold ${
                        record.lateDays > 0
                          ? "text-rose-600"
                          : "text-slate-500"
                      }`}
                    >
                      {record.lateDays > 0
                        ? `${record.lateDays} days`
                        : "-"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm font-bold text-slate-700">
                      ₹{record.fine.toLocaleString("en-IN")}
                    </span>

                    {record.fine > 0 && (
                      <p
                        className={`mt-1 text-[10px] font-medium ${
                          record.finePaid
                            ? "text-emerald-600"
                            : "text-rose-500"
                        }`}
                      >
                        {record.finePaid ? "Paid" : "Unpaid"}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        statusStyles[record.displayStatus] ||
                        "border-slate-100 bg-slate-50 text-slate-600"
                      }`}
                    >
                      {record.displayStatus}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {record.displayStatus !== "Returned" ? (
                      <button
                        onClick={() => handleReturn(record)}
                        disabled={returningId === record._id}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {returningId === record._id ? (
                          <LoaderCircle
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <CircleCheck size={15} />
                        )}

                        {returningId === record._id
                          ? "Returning..."
                          : "Return"}
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={15} />
                        Completed
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <BookOpen size={25} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No borrowing records found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or selected filter.
                    </p>

                    {(search || filter !== "All") && (
                      <button
                        onClick={() => {
                          setSearch("");
                          setFilter("All");
                        }}
                        className="mt-3 text-xs font-semibold text-violet-600 hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing {filteredRecords.length} of {records.length} records
          </p>

          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live database · Auto refresh every 30 seconds
          </p>
        </div>
      </div>
    </div>
  );
}
