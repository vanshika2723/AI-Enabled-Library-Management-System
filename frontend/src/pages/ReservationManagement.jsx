
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
  Search,
  User,
  Mail,
  CheckCheck,
  ClipboardList,
  Sparkles,
} from "lucide-react";

import api from "../utils/api";

// Get local date in YYYY-MM-DD format
const getTodayDate = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Convert date into comparable date key
const getDateKey = (date) => {
  if (!date) return "";

  if (typeof date === "string") {
    return date.slice(0, 10);
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Format date
const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function ReservationManagement() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Fetch reservations
  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/reservations/all");

      setReservations(
        data.reservations || data.data || []
      );
    } catch (err) {
      setError(
        err.message || "Unable to fetch reservations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  // Update reservation status
  const updateStatus = async (
    id,
    status,
    rejectionReason = ""
  ) => {
    const messages = {
      Approved: "Approve this reservation?",
      Rejected: "Reject this reservation?",
      Fulfilled:
        "Issue this reserved book and mark reservation as fulfilled?",
    };

    if (!window.confirm(messages[status])) return;

    try {
      setUpdatingId(id);

      await api(`/reservations/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(status === "Rejected"
            ? { rejectionReason }
            : {}),
        }),
      });

      await fetchReservations();
    } catch (err) {
      alert(err.message || "Unable to update reservation.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Reject reservation with reason
  const rejectReservation = (id) => {
    const reason = window.prompt(
      "Enter rejection reason:",
      "Reservation request rejected by administrator."
    );

    if (reason === null) return;

    updateStatus(
      id,
      "Rejected",
      reason.trim() || "No reason provided."
    );
  };

  // Status badge styles
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "rejected":
        return "bg-red-50 text-red-700 border-red-100";

      case "cancelled":
        return "bg-gray-100 text-gray-600 border-gray-200";

      case "fulfilled":
        return "bg-purple-100 text-purple-700 border-purple-200";

      default:
        return "bg-amber-50 text-amber-700 border-amber-100";
    }
  };

  // Filter and search
  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesFilter =
        filter === "All" ||
        reservation.status?.toLowerCase() ===
          filter.toLowerCase();

      const book =
        reservation.book &&
        typeof reservation.book === "object"
          ? reservation.book
          : null;

      const student =
        reservation.student &&
        typeof reservation.student === "object"
          ? reservation.student
          : reservation.user &&
              typeof reservation.user === "object"
            ? reservation.user
            : null;

      const searchText = [
        book?.title,
        book?.author,
        student?.name,
        student?.email,
        reservation._id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        searchText.includes(search.toLowerCase())
      );
    });
  }, [reservations, filter, search]);

  // Statistics
  const stats = [
    {
      title: "Total Reservations",
      value: reservations.length,
      icon: BookOpen,
      iconStyle: "bg-purple-100 text-purple-700",
      border: "border-l-purple-500",
    },
    {
      title: "Pending",
      value: reservations.filter(
        (r) => r.status === "Pending"
      ).length,
      icon: Clock,
      iconStyle: "bg-amber-100 text-amber-700",
      border: "border-l-amber-500",
    },
    {
      title: "Approved",
      value: reservations.filter(
        (r) => r.status === "Approved"
      ).length,
      icon: CheckCircle,
      iconStyle: "bg-emerald-100 text-emerald-700",
      border: "border-l-emerald-500",
    },
    {
      title: "Fulfilled",
      value: reservations.filter(
        (r) => r.status === "Fulfilled"
      ).length,
      icon: CheckCheck,
      iconStyle: "bg-violet-100 text-violet-700",
      border: "border-l-violet-500",
    },
  ];

  const filters = [
    "All",
    "Pending",
    "Approved",
    "Rejected",
    "Fulfilled",
    "Cancelled",
  ];

  const today = getTodayDate();

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-100 bg-purple-50 px-3 py-1.5 text-purple-700">
            <Sparkles size={15} />

            <span className="text-xs font-bold tracking-wider">
              LIBRARY ADMINISTRATION
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Reservation Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage, approve and monitor student book reservations.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReservations}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow-lg shadow-purple-100 transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className={`rounded-2xl border border-gray-100 border-l-4 ${item.border} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {item.value}
                  </h2>
                </div>

                <div
                  className={`rounded-2xl p-4 ${item.iconStyle}`}
                >
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={19}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by book, student name, email or reservation ID..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-50"
          />
        </div>
      </div>

      {/* Status Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((status) => (
          <button
            type="button"
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              filter === status
                ? "bg-purple-600 text-white shadow-md shadow-purple-100"
                : "border border-gray-200 bg-white text-gray-600 hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!loading && !error && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-bold text-purple-700">
              {filteredReservations.length}
            </span>{" "}
            reservations
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
          <LoaderCircle
            className="mx-auto animate-spin text-purple-600"
            size={38}
          />

          <p className="mt-4 font-medium text-gray-500">
            Loading reservations...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={20} />
            Unable to load reservations
          </div>

          <p className="mt-2 text-sm">{error}</p>

          <button
            type="button"
            onClick={fetchReservations}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading &&
        !error &&
        filteredReservations.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-400">
              <BookOpen size={32} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              No Reservations Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        )}

      {/* Reservation Cards */}
      {!loading &&
        !error &&
        filteredReservations.length > 0 && (
          <div className="space-y-5">
            {filteredReservations.map((reservation) => {
              const book =
                reservation.book &&
                typeof reservation.book === "object"
                  ? reservation.book
                  : null;

              const student =
                reservation.student &&
                typeof reservation.student === "object"
                  ? reservation.student
                  : reservation.user &&
                      typeof reservation.user === "object"
                    ? reservation.user
                    : null;

              const status =
                reservation.status?.toLowerCase();

              const isUpdating =
                updatingId === reservation._id;

              const startDateKey = getDateKey(
                reservation.startDate
              );

              const endDateKey = getDateKey(
                reservation.endDate
              );

              const canFulfill =
                status === "approved" &&
                startDateKey &&
                endDateKey &&
                startDateKey <= today &&
                endDateKey > today;

              const waitingForStart =
                status === "approved" &&
                startDateKey &&
                startDateKey > today;

              const expired =
                status === "approved" &&
                endDateKey &&
                endDateKey <= today;

              return (
                <div
                  key={reservation._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-purple-100 hover:shadow-lg"
                >
                  {/* Card Top Accent */}
                  <div className="h-1 bg-gradient-to-r from-purple-500 via-violet-500 to-fuchsia-400" />

                  <div className="p-5 sm:p-6">

                    {/* Book and Student */}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-purple-700">
                          <BookOpen size={27} />
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {book?.title ||
                              "Book details unavailable"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            By {book?.author || "Unknown Author"}
                          </p>

                          <div className="mt-4 space-y-2">
                            <p className="flex items-center gap-2 text-sm font-medium text-gray-700">
                              <User
                                size={16}
                                className="text-purple-600"
                              />

                              {student?.name ||
                                "Student details unavailable"}
                            </p>

                            {student?.email && (
                              <p className="flex items-center gap-2 text-sm text-gray-500">
                                <Mail size={16} />
                                {student.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`rounded-full border px-4 py-2 text-xs font-bold capitalize ${getStatusStyle(
                          reservation.status
                        )}`}
                      >
                        {reservation.status || "Pending"}
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="my-6 grid grid-cols-1 gap-3 rounded-2xl border border-purple-50 bg-purple-50/40 p-4 sm:grid-cols-3">
                      <div>
                        <p className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-purple-600"
                          />
                          Reservation Date
                        </p>

                        <p className="mt-2 font-bold text-gray-800">
                          {formatDate(
                            reservation.reservationDate ||
                              reservation.createdAt
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-purple-600"
                          />
                          Start Date
                        </p>

                        <p className="mt-2 font-bold text-gray-800">
                          {formatDate(reservation.startDate)}
                        </p>
                      </div>

                      <div>
                        <p className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-purple-600"
                          />
                          End Date
                        </p>

                        <p className="mt-2 font-bold text-gray-800">
                          {formatDate(reservation.endDate)}
                        </p>
                      </div>
                    </div>

                    {/* Fulfillment Messages */}
                    {waitingForStart && (
                      <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
                        <Clock
                          size={19}
                          className="mt-0.5 shrink-0"
                        />

                        <p>
                          Book can be issued on or after{" "}
                          <strong>
                            {formatDate(reservation.startDate)}
                          </strong>.
                        </p>
                      </div>
                    )}

                    {expired && (
                      <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle
                          size={19}
                          className="mt-0.5 shrink-0"
                        />

                        <p>
                          Reservation end date has passed.
                          This reservation cannot be fulfilled
                          using the current date rules.
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
                      <p className="break-all text-xs text-gray-400">
                        ID: {reservation._id}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        {status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateStatus(
                                  reservation._id,
                                  "Approved"
                                )
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
                            >
                              <CheckCircle size={16} />
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                rejectReservation(
                                  reservation._id
                                )
                              }
                              disabled={isUpdating}
                              className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </>
                        )}

                        {status === "approved" && (
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus(
                                reservation._id,
                                "Fulfilled"
                              )
                            }
                            disabled={!canFulfill || isUpdating}
                            title={
                              canFulfill
                                ? "Issue reserved book"
                                : "Book can only be issued during the reservation date range"
                            }
                            className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                          >
                            {isUpdating ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <CheckCheck size={16} />
                            )}

                            {isUpdating
                              ? "Processing..."
                              : "Mark Fulfilled"}
                          </button>
                        )}

                        {isUpdating && (
                          <LoaderCircle
                            className="animate-spin text-purple-600"
                            size={22}
                          />
                        )}
                      </div>
                    </div>

                    {/* Admin Note */}
                    {reservation.adminNote && (
                      <div className="mt-4 rounded-xl border border-purple-100 bg-purple-50 p-4 text-sm text-gray-700">
                        <strong className="text-purple-800">
                          Admin Note:
                        </strong>{" "}
                        {reservation.adminNote}
                      </div>
                    )}

                    {/* Rejection Reason */}
                    {reservation.rejectionReason && (
                      <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <strong>Rejection Reason:</strong>{" "}
                        {reservation.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}

export default ReservationManagement;
