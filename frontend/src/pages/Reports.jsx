
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Users,
  Download,
  CalendarDays,
  PieChart,
  RefreshCw,
  Printer,
  Search,
  AlertTriangle,
  IndianRupee,
  RotateCcw,
  TrendingUp,
  CheckCircle2,
  Clock,
  LoaderCircle,
  FileSpreadsheet,
} from "lucide-react";
import api from "../utils/api";

const money = (amount = 0) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const dateLabel = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const csvEscape = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

const downloadCSV = (records, filename) => {
  const rows = [
    [
      "Borrow ID",
      "Student Name",
      "Student ID",
      "Book Title",
      "Author",
      "Category",
      "Issue Date",
      "Due Date",
      "Return Date",
      "Status",
      "Fine",
      "Fine Paid",
    ],
    ...records.map((item) => [
      item._id,
      item.student?.name || "Unknown",
      item.student?.studentId || "",
      item.book?.title || "Unknown",
      item.book?.author || "",
      item.book?.category || "",
      dateLabel(item.issueDate),
      dateLabel(item.dueDate),
      dateLabel(item.returnDate),
      item.status || "",
      item.fineAmount || 0,
      item.finePaid ? "Yes" : "No",
    ]),
  ];

  const csv = rows
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

const getLastSixMonths = () => {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    return {
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      issued: 0,
      returned: 0,
    };
  });
};

const getStatus = (record) => {
  if (record.status === "Returned") return "Returned";
  if (record.status === "Overdue") return "Overdue";

  if (record.status === "Issued" && record.dueDate) {
    const due = new Date(record.dueDate);
    const today = new Date();

    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (due.getTime() < today.getTime()) return "Overdue";
  }

  return record.status || "Issued";
};

const statusColors = {
  Issued: "bg-violet-50 text-violet-600",
  Returned: "bg-emerald-50 text-emerald-600",
  Overdue: "bg-rose-50 text-rose-600",
};

export default function Reports() {
  const [borrows, setBorrows] = useState([]);
  const [stats, setStats] = useState({});

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    startDate: "",
    endDate: "",
    status: "",
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch all borrowing records
  const fetchReports = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const firstPage = await api("/borrows?page=1&limit=100");

      let allRecords = firstPage.borrows || [];
      const totalPages = Number(firstPage.totalPages || 1);

      for (let page = 2; page <= totalPages; page++) {
        const response = await api(
          `/borrows?page=${page}&limit=100`
        );

        allRecords = allRecords.concat(response.borrows || []);
      }

      setBorrows(allRecords);

      try {
        const statsData = await api("/borrows/stats");
        setStats(statsData || {});
      } catch (statsError) {
        console.error("Stats loading error:", statsError);
        setStats({});
      }
    } catch (err) {
      console.error("Reports loading error:", err);
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Apply filters on fetched records
  const filteredBorrows = useMemo(() => {
    return borrows.filter((item) => {
      const issueDate = item.issueDate
        ? new Date(item.issueDate)
        : null;

      const recordDate = issueDate
        ? `${issueDate.getFullYear()}-${String(
            issueDate.getMonth() + 1
          ).padStart(2, "0")}-${String(issueDate.getDate()).padStart(2, "0")}`
        : "";

      const matchesStart =
        !appliedFilters.startDate ||
        (recordDate && recordDate >= appliedFilters.startDate);

      const matchesEnd =
        !appliedFilters.endDate ||
        (recordDate && recordDate <= appliedFilters.endDate);

      const matchesStatus =
        !appliedFilters.status ||
        getStatus(item) === appliedFilters.status;

      return matchesStart && matchesEnd && matchesStatus;
    });
  }, [borrows, appliedFilters]);

  // Summary calculations
  const totalIssued = filteredBorrows.length;

  const totalReturned = filteredBorrows.filter(
    (item) => item.status === "Returned"
  ).length;

  const totalOverdue = filteredBorrows.filter(
    (item) => getStatus(item) === "Overdue"
  ).length;

  const activeStudents = new Set(
    filteredBorrows
      .filter((item) => getStatus(item) !== "Returned")
      .map((item) => item.student?._id)
      .filter(Boolean)
  ).size;

  const totalFine = filteredBorrows.reduce(
    (sum, item) => sum + Number(item.fineAmount || 0),
    0
  );

  const pendingFine = filteredBorrows
    .filter((item) => !item.finePaid)
    .reduce(
      (sum, item) => sum + Number(item.fineAmount || 0),
      0
    );

  const collectedFine = filteredBorrows
    .filter((item) => item.finePaid)
    .reduce(
      (sum, item) => sum + Number(item.fineAmount || 0),
      0
    );

  const returnRate = totalIssued
    ? Math.round((totalReturned / totalIssued) * 100)
    : 0;

  // Monthly chart
  const monthlyData = useMemo(() => {
    const months = getLastSixMonths();

    filteredBorrows.forEach((borrow) => {
      if (!borrow.issueDate) return;

      const issue = new Date(borrow.issueDate);

      const issueMonth = months.find(
        (month) =>
          month.monthIndex === issue.getMonth() &&
          month.year === issue.getFullYear()
      );

      if (issueMonth) issueMonth.issued += 1;

      if (borrow.returnDate) {
        const returned = new Date(borrow.returnDate);

        const returnMonth = months.find(
          (month) =>
            month.monthIndex === returned.getMonth() &&
            month.year === returned.getFullYear()
        );

        if (returnMonth) returnMonth.returned += 1;
      }
    });

    return months;
  }, [filteredBorrows]);

  const maxMonthly = Math.max(
    1,
    ...monthlyData.map((item) =>
      Math.max(item.issued, item.returned)
    )
  );

  // Top books
  const topBooks = useMemo(() => {
    const map = {};

    filteredBorrows.forEach((borrow) => {
      const book = borrow.book;
      if (!book) return;

      const key = book._id || book.title;

      if (!map[key]) {
        map[key] = {
          title: book.title || "Untitled",
          author: book.author || "Unknown author",
          issued: 0,
        };
      }

      map[key].issued += 1;
    });

    return Object.values(map)
      .sort((a, b) => b.issued - a.issued)
      .slice(0, 5)
      .map((book, index) => ({
        ...book,
        rank: index + 1,
      }));
  }, [filteredBorrows]);

  // Student activity
  const studentActivity = useMemo(() => {
    const map = {};

    filteredBorrows.forEach((borrow) => {
      const student = borrow.student;
      if (!student) return;

      const key =
        student._id || student.studentId || student.name;

      if (!map[key]) {
        map[key] = {
          name: student.name || "Unknown Student",
          id: student.studentId || "—",
          borrowed: 0,
          returned: 0,
        };
      }

      map[key].borrowed += 1;

      if (borrow.status === "Returned") {
        map[key].returned += 1;
      }
    });

    return Object.values(map)
      .sort((a, b) => b.borrowed - a.borrowed)
      .slice(0, 5);
  }, [filteredBorrows]);

  // Category distribution
  const categories = useMemo(() => {
    const map = {};

    filteredBorrows.forEach((borrow) => {
      const name = borrow.book?.category || "Uncategorized";
      map[name] = (map[name] || 0) + 1;
    });

    const colors = [
      "bg-violet-500",
      "bg-emerald-500",
      "bg-amber-500",
      "bg-rose-500",
      "bg-indigo-500",
    ];

    const total = filteredBorrows.length || 1;

    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count], index) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100),
        color: colors[index % colors.length],
      }));
  }, [filteredBorrows]);

  // Summary cards
  const summaryCards = [
    {
      title: "Total Issued",
      value: totalIssued,
      note: "Borrowing records",
      icon: BookOpen,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Total Returned",
      value: totalReturned,
      note: "Successfully returned",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Active Students",
      value: activeStudents,
      note: "Currently borrowing",
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Overdue Books",
      value: totalOverdue,
      note: "Requires attention",
      icon: AlertTriangle,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  const handleApplyFilters = () => {
    if (startDate && endDate && startDate > endDate) {
      setError("From Date cannot be later than To Date.");
      return;
    }

    setError("");

    setAppliedFilters({
      startDate,
      endDate,
      status,
    });
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setStatus("");

    setAppliedFilters({
      startDate: "",
      endDate: "",
      status: "",
    });
  };

  const handleExport = () => {
    if (!filteredBorrows.length) return;

    downloadCSV(
      filteredBorrows,
      "SmartLib-Borrowing-Report.csv"
    );
  };

  const handleFineExport = () => {
    const fineRecords = filteredBorrows.filter(
      (item) => Number(item.fineAmount || 0) > 0
    );

    if (!fineRecords.length) return;

    downloadCSV(
      fineRecords,
      "SmartLib-Fines-Report.csv"
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const fineRecords = filteredBorrows.filter(
    (item) =>
      getStatus(item) === "Overdue" ||
      Number(item.fineAmount || 0) > 0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600">
              <BarChart3 size={22} />
            </div>

            <h1 className="text-2xl font-bold text-slate-800">
              Reports & Analytics
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Track library performance, borrowing activity and fine collection.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            onClick={() => fetchReports(true)}
            disabled={refreshing || loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Printer size={16} />
            Print / PDF
          </button>

          <button
            onClick={handleExport}
            disabled={!filteredBorrows.length || loading}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm print:hidden">
        <div className="mb-5 flex items-center gap-2">
          <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
            <CalendarDays size={18} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Report Filters
            </h2>
            <p className="text-xs text-slate-400">
              Select a date range and borrowing status
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
              From Date
            </label>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
              To Date
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
              Borrow Status
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            >
              <option value="">All Statuses</option>
              <option value="Issued">Issued</option>
              <option value="Returned">Returned</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleApplyFilters}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Search size={16} />
              Apply
            </button>

            <button
              onClick={handleReset}
              title="Reset filters"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500 transition hover:bg-slate-50"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertTriangle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Report Notice</p>
            <p className="mt-1">{error}</p>
          </div>

          <button
            onClick={() => setError("")}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white">
          <LoaderCircle
            size={34}
            className="animate-spin text-violet-600"
          />
          <p className="text-sm font-medium text-slate-500">
            Generating library reports...
          </p>
        </div>
      )}

      {!loading && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className={`inline-flex rounded-xl p-3 ${card.color}`}>
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-slate-800">
                    {card.value.toLocaleString("en-IN")}
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {card.note}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Fine Overview */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-slate-500">
                <IndianRupee size={18} />
                <span className="text-sm font-semibold">Total Fine</span>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-slate-800">
                {money(totalFine)}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Total fines in selected report
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5">
              <div className="flex items-center gap-2 text-amber-700">
                <Clock size={18} />
                <span className="text-sm font-semibold">Pending Fine</span>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-amber-800">
                {money(pendingFine)}
              </h3>

              <p className="mt-1 text-xs text-amber-600">
                Awaiting collection
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold">Collected Fine</span>
              </div>

              <h3 className="mt-3 text-2xl font-bold text-emerald-800">
                {money(collectedFine)}
              </h3>

              <p className="mt-1 text-xs text-emerald-600">
                Successfully collected
              </p>
            </div>
          </div>

          {/* Performance Overview */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Return Rate
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-slate-800">
                    {returnRate}%
                  </h3>
                </div>

                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <TrendingUp size={23} />
                </div>
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${returnRate}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                {totalReturned} returned out of {totalIssued} borrowing records
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Library Activity
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-slate-800">
                    {totalIssued.toLocaleString("en-IN")}
                  </h3>
                </div>

                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <BarChart3 size={23} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-violet-600">
                  <span className="h-2 w-2 rounded-full bg-violet-500" />
                  {totalIssued - totalReturned} Active
                </span>

                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {totalReturned} Returned
                </span>

                <span className="flex items-center gap-1.5 text-rose-600">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  {totalOverdue} Overdue
                </span>
              </div>
            </div>
          </div>

          {/* Monthly Chart */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Monthly Borrowing Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Monthly issued and returned book records
                </p>
              </div>

              <div className="flex gap-4 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                  Issued
                </span>

                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Returned
                </span>
              </div>
            </div>

            <div className="mt-8 flex h-64 items-end justify-between gap-2 border-b border-slate-100 pb-2 sm:gap-4">
              {monthlyData.map((item) => (
                <div
                  key={`${item.month}-${item.year}`}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                >
                  <div className="flex h-full w-full items-end justify-center gap-1">
                    <div
                      title={`Issued: ${item.issued}`}
                      style={{
                        height: `${(item.issued / maxMonthly) * 100}%`,
                        minHeight: item.issued ? "4px" : "0",
                      }}
                      className="w-[38%] max-w-10 rounded-t-md bg-violet-500 transition-all"
                    />

                    <div
                      title={`Returned: ${item.returned}`}
                      style={{
                        height: `${(item.returned / maxMonthly) * 100}%`,
                        minHeight: item.returned ? "4px" : "0",
                      }}
                      className="w-[38%] max-w-10 rounded-t-md bg-emerald-400 transition-all"
                    />
                  </div>

                  <span className="text-xs text-slate-400">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Categories and Top Books */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Category */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <PieChart size={19} className="text-violet-600" />
                <h2 className="font-bold text-slate-800">
                  Borrowing by Category
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Most popular book categories
              </p>

              {categories.length ? (
                <div className="mt-6 space-y-5">
                  {categories.map((cat) => (
                    <div key={cat.name}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-600">
                          {cat.name}
                        </span>

                        <span className="text-xs font-semibold text-slate-700">
                          {cat.count}{" "}
                          <span className="text-slate-400">
                            ({cat.percentage}%)
                          </span>
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          style={{ width: `${cat.percentage}%` }}
                          className={`h-full rounded-full ${cat.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-slate-400">
                  No category data available.
                </p>
              )}
            </div>

            {/* Top Books */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <BarChart3 size={19} className="text-violet-600" />
                <h2 className="font-bold text-slate-800">
                  Most Borrowed Books
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Top five books by borrowing count
              </p>

              <div className="mt-5 space-y-4">
                {topBooks.length ? (
                  topBooks.map((book) => (
                    <div
                      key={`${book.rank}-${book.title}`}
                      className="flex items-center gap-3"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          book.rank === 1
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {book.rank}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {book.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {book.author}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-700">
                          {book.issued}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          borrows
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No book activity available.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Student Activity */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="p-5">
              <div className="flex items-center gap-2">
                <Users size={19} className="text-violet-600" />
                <h2 className="font-bold text-slate-800">
                  Student Borrowing Activity
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Top active students in the selected report
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Borrowed</th>
                    <th className="px-5 py-3 font-semibold">Returned</th>
                    <th className="px-5 py-3 font-semibold">Return Rate</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {studentActivity.map((student) => {
                    const rate = student.borrowed
                      ? Math.round(
                          (student.returned / student.borrowed) * 100
                        )
                      : 0;

                    return (
                      <tr
                        key={student.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-700">
                            {student.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {student.id}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                          {student.borrowed}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-emerald-600">
                          {student.returned}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-emerald-400"
                                style={{ width: `${rate}%` }}
                              />
                            </div>

                            <span className="text-xs font-medium text-slate-500">
                              {rate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {studentActivity.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-slate-400">
                  No student activity found.
                </p>
              )}
            </div>
          </div>

          {/* Fine and Overdue */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <IndianRupee size={19} className="text-violet-600" />
                  <h2 className="font-bold text-slate-800">
                    Fine & Overdue Details
                  </h2>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Outstanding fines and overdue borrowing records
                </p>
              </div>

              <button
                onClick={handleFineExport}
                disabled={!fineRecords.length}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 print:hidden"
              >
                <FileSpreadsheet size={16} />
                Export Fine CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Book</th>
                    <th className="px-5 py-3 font-semibold">Due Date</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Fine</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {fineRecords.map((item) => {
                    const currentStatus = getStatus(item);

                    return (
                      <tr key={item._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                          {item.student?.name || "Unknown"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {item.book?.title || "Unknown"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {dateLabel(item.dueDate)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              statusColors[currentStatus] ||
                              "bg-slate-50 text-slate-600"
                            }`}
                          >
                            {currentStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-slate-700">
                          {money(item.fineAmount)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`text-xs font-semibold ${
                              item.finePaid
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }`}
                          >
                            {item.finePaid ? "Paid" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {!fineRecords.length && (
                <p className="px-5 py-10 text-center text-sm text-slate-400">
                  No overdue or fine records in this report.
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-5 py-4 text-xs text-slate-400 sm:flex-row">
            <p>
              SmartLib AI · Reports & Analytics
            </p>

            <p>
              {filteredBorrows.length} records · Generated{" "}
              {new Date().toLocaleString("en-IN")}
            </p>
          </div>

          {/* Print styles */}
          <style>{`
            @media print {
              body {
                background: white !important;
              }

              nav, aside, header, button {
                display: none !important;
              }

              main {
                padding: 0 !important;
              }

              * {
                box-shadow: none !important;
              }
            }
          `}</style>
        </>
      )}
    </div>
  );
}
