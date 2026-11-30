
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Clock,
  XCircle,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  CheckCheck,
  LoaderCircle,
  Sparkles,
  CalendarCheck,
  Search,
} from "lucide-react";

import api from "../utils/api";

function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Fetch student reservations
  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api("/reservations/my");

      setReservations(
        data.reservations || data.data || []
      );
    } catch (err) {
      setError(
        err.message || "Failed to load reservations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  // Cancel reservation
  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this reservation?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);

      await api(`/reservations/${id}/cancel`, {
        method: "PATCH",
      });

      await fetchReservations();
    } catch (err) {
      alert(err.message || "Unable to cancel reservation.");
    } finally {
      setCancellingId(null);
    }
  };

  // Status styles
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

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Not available";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Statistics
  const stats = [
    {
      title: "Total Reservations",
      value: reservations.length,
      icon: BookOpen,
      style: "bg-purple-100 text-purple-700",
      border: "border-l-purple-500",
    },
    {
      title: "Pending",
      value: reservations.filter(
        (r) => r.status?.toLowerCase() === "pending"
      ).length,
      icon: Clock,
      style: "bg-amber-100 text-amber-700",
      border: "border-l-amber-500",
    },
    {
      title: "Approved",
      value: reservations.filter(
        (r) => r.status?.toLowerCase() === "approved"
      ).length,
      icon: CheckCircle,
      style: "bg-emerald-100 text-emerald-700",
      border: "border-l-emerald-500",
    },
    {
      title: "Fulfilled",
      value: reservations.filter(
        (r) => r.status?.toLowerCase() === "fulfilled"
      ).length,
      icon: CheckCheck,
      style: "bg-violet-100 text-violet-700",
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

  // Search and filter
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

      const searchText = [
        book?.title,
        book?.author,
        reservation._id,
        reservation.status,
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

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-100 bg-purple-50 px-3 py-1.5 text-purple-700">
            <Sparkles size={15} />

            <span className="text-xs font-bold tracking-wider">
              STUDENT PORTAL
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            My Reservations
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track your reserved library books.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchReservations}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-100 transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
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

                <div className={`rounded-2xl p-4 ${item.style}`}>
                  <Icon size={24} />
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
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by book title, author or reservation ID..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-purple-400 focus:bg-white focus:ring-4 focus:ring-purple-50"
          />
        </div>
      </div>

      {/* Filters */}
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

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-purple-600"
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
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading &&
        !error &&
        filteredReservations.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-5 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-500">
              <BookOpen size={32} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {reservations.length === 0
                ? "No Reservations Yet"
                : "No Matching Reservations"}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {reservations.length === 0
                ? "Your reserved books will appear here."
                : "Try another search term or status filter."}
            </p>
          </div>
        )}

      {/* Reservation Cards */}
      {!loading &&
        !error &&
        filteredReservations.length > 0 && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredReservations.map((reservation) => {
              const book =
                reservation.book &&
                typeof reservation.book === "object"
                  ? reservation.book
                  : null;

              const status =
                reservation.status?.toLowerCase();

              const isCancelling =
                cancellingId === reservation._id;

              return (
                <div
                  key={reservation._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-purple-100 hover:shadow-lg"
                >
                  <div className="h-1 bg-gradient-to-r from-purple-500 via-violet-500 to-fuchsia-400" />

                  <div className="p-5 sm:p-6">

                    {/* Book Details */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-purple-700">
                          <BookOpen size={26} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-gray-900">
                            {book?.title ||
                              "Book Details Unavailable"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {book?.author || "Unknown Author"}
                          </p>

                          {book?.isbn && (
                            <p className="mt-2 text-xs text-gray-400">
                              ISBN: {book.isbn}
                            </p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(
                          reservation.status
                        )}`}
                      >
                        {reservation.status || "Pending"}
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="my-5 grid grid-cols-1 gap-4 rounded-2xl border border-purple-50 bg-purple-50/40 p-4 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-purple-600"
                          />
                          Start Date
                        </div>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {formatDate(reservation.startDate)}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarDays
                            size={15}
                            className="text-purple-600"
                          />
                          End Date
                        </div>

                        <p className="mt-2 text-sm font-bold text-gray-800">
                          {formatDate(reservation.endDate)}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                          <CalendarCheck
                            size={15}
                            className="text-purple-600"
                          />
                          Reservation Created
                        </div>

                        <p className="mt-2 text-sm font-semibold text-gray-800">
                          {formatDate(
                            reservation.createdAt ||
                              reservation.reservationDate
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Rejection Reason */}
                    {reservation.rejectionReason && (
                      <div className="mb-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <div className="flex items-center gap-2 font-bold">
                          <AlertCircle size={17} />
                          Rejection Reason
                        </div>

                        <p className="mt-2">
                          {reservation.rejectionReason}
                        </p>
                      </div>
                    )}

                    {/* Admin Note */}
                    {reservation.adminNote && (
                      <div className="mb-4 rounded-xl border border-purple-100 bg-purple-50 p-4 text-sm text-purple-800">
                        <strong>Library Admin Note:</strong>

                        <p className="mt-1">
                          {reservation.adminNote}
                        </p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                      <p className="text-xs text-gray-400">
                        Reservation ID:{" "}
                        <span className="font-semibold text-gray-600">
                          {reservation._id?.slice(-8)}
                        </span>
                      </p>

                      {["pending", "approved"].includes(status) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCancel(reservation._id)
                          }
                          disabled={isCancelling}
                          className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isCancelling ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <XCircle size={16} />
                          )}

                          {isCancelling
                            ? "Cancelling..."
                            : "Cancel Reservation"}
                        </button>
                      )}

                      {status === "fulfilled" && (
                        <span className="flex items-center gap-2 rounded-xl bg-purple-50 px-4 py-2.5 text-sm font-semibold text-purple-700">
                          <CheckCheck size={16} />
                          Book Issued
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}

export default MyReservations;
