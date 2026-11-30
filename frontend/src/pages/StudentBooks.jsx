
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  Filter,
  CalendarDays,
  RefreshCw,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookmarkPlus,
} from "lucide-react";

import api from "../utils/api";

// Get tomorrow's date in YYYY-MM-DD format
const getTomorrowDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Default reservation end date: 8 days from today
const getDefaultEndDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 8);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getBookList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.books)) return response.books;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.books)) return response.data.books;

  return [];
};

export default function StudentBooks() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedBook, setSelectedBook] = useState(null);

  const [startDate, setStartDate] = useState(getTomorrowDate());
  const [endDate, setEndDate] = useState(getDefaultEndDate());

  const [reserving, setReserving] = useState(false);
  const [reserveError, setReserveError] = useState("");

  // Load books
  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api("/books");
      setBooks(getBookList(response));
    } catch (err) {
      setError(err.message || "Unable to load books.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const response = await api("/categories");

      setCategories(
        (response.categories || [])
          .map((item) => item.name)
          .filter(Boolean)
      );
    } catch (err) {
      console.error("Unable to load categories:", err);
    }
  }, []);

  useEffect(() => {
    loadBooks();
    loadCategories();
  }, [loadBooks, loadCategories]);

  // Search and category filtering
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const term = search.toLowerCase();

      const matchesSearch =
        (book.title || "").toLowerCase().includes(term) ||
        (book.author || "").toLowerCase().includes(term) ||
        (book.isbn || "").toLowerCase().includes(term);

      const matchesCategory =
        category === "All Categories" ||
        book.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [books, search, category]);

  // Open reservation modal
  const openReservation = (book) => {
    if (Number(book.availableCopies) <= 0) return;

    setSelectedBook(book);
    setStartDate(getTomorrowDate());
    setEndDate(getDefaultEndDate());
    setReserveError("");
    setSuccess("");
  };

  // Close reservation modal
  const closeReservation = () => {
    if (reserving) return;

    setSelectedBook(null);
    setReserveError("");
  };

  // Submit reservation
  const handleReservation = async (e) => {
    e.preventDefault();

    if (!selectedBook?._id) {
      setReserveError("Please select a valid book.");
      return;
    }

    if (!startDate || !endDate) {
      setReserveError("Please select both reservation dates.");
      return;
    }

    if (startDate < getTomorrowDate()) {
      setReserveError("Start date must be tomorrow or later.");
      return;
    }

    if (endDate <= startDate) {
      setReserveError("End date must be after start date.");
      return;
    }

    try {
      setReserving(true);
      setReserveError("");

      const response = await api("/reservations", {
        method: "POST",
        body: JSON.stringify({
          bookId: selectedBook._id,
          startDate,
          endDate,
        }),
      });

      setSelectedBook(null);

      setSuccess(
        response.message ||
          "Book reservation submitted successfully!"
      );

      await loadBooks();
    } catch (err) {
      setReserveError(
        err.message || "Unable to create reservation."
      );
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-violet-600">
            Student Portal
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Browse Library Books
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Explore available books and reserve your favourite titles.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBooks}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} />

          <span className="flex-1">{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search book title, author or ISBN..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400"
            />
          </div>

          <div className="relative sm:w-60">
            <Filter
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-violet-400"
            >
              <option value="All Categories">
                All Categories
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Book Count */}
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-800">
          Available Library Collection
        </h2>

        <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
          {filteredBooks.length} Books
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl bg-white py-16 text-center">
          <Loader2
            size={35}
            className="mx-auto animate-spin text-violet-600"
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading library books...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredBooks.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <BookOpen
            size={45}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-bold text-slate-800">
            No Books Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try another search or category.
          </p>
        </div>
      )}

      {/* Book Cards */}
      {!loading && !error && filteredBooks.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {filteredBooks.map((book) => {
            const available = Number(book.availableCopies || 0);

            return (
              <div
                key={book._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Book Cover */}
                <div className="flex h-44 items-center justify-center bg-gradient-to-br from-violet-50 to-indigo-100">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="h-full w-full object-contain p-3"
                    />
                  ) : (
                    <BookOpen
                      size={65}
                      className="text-violet-300"
                    />
                  )}
                </div>

                <div className="space-y-3 p-5">

                  <div>
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                      {book.category || "General"}
                    </span>

                    <h3 className="mt-3 text-lg font-bold text-slate-900">
                      {book.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      By {book.author || "Unknown Author"}
                    </p>
                  </div>

                  {book.description && (
                    <p className="line-clamp-2 text-sm text-slate-500">
                      {book.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        Availability
                      </p>

                      <p
                        className={`mt-1 text-sm font-bold ${
                          available > 0
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {available > 0
                          ? `${available} Copies Available`
                          : "Out of Stock"}
                      </p>
                    </div>

                    <span className="text-xs text-slate-400">
                      {book.language || "English"}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={available <= 0}
                    onClick={() => openReservation(book)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <BookmarkPlus size={18} />

                    {available > 0
                      ? "Reserve Book"
                      : "Unavailable"}
                  </button>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Reservation Modal */}
      {selectedBook && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">

          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Reserve Book
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Submit your reservation request.
                </p>
              </div>

              <button
                type="button"
                onClick={closeReservation}
                disabled={reserving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close reservation modal"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleReservation}
              className="space-y-5 p-5"
            >

              {/* Selected Book */}
              <div className="flex items-center gap-4 rounded-xl bg-violet-50 p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600">
                  <BookOpen size={28} />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">
                    {selectedBook.title}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {selectedBook.author}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-emerald-600">
                    {selectedBook.availableCopies} copies available
                  </p>
                </div>
              </div>

              {/* Reservation Start Date */}
              <div>
                <label
                  htmlFor="reservation-start-date"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <CalendarDays size={17} />
                  Reservation Start Date
                </label>

                <input
                  id="reservation-start-date"
                  type="date"
                  value={startDate}
                  min={getTomorrowDate()}
                  onChange={(e) => {
                    setStartDate(e.target.value);

                    if (e.target.value >= endDate) {
                      setEndDate("");
                    }

                    setReserveError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  required
                  disabled={reserving}
                />
              </div>

              {/* Reservation End Date */}
              <div>
                <label
                  htmlFor="reservation-end-date"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <CalendarDays size={17} />
                  Reservation End Date
                </label>

                <input
                  id="reservation-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || getTomorrowDate()}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setReserveError("");
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  required
                  disabled={reserving}
                />
              </div>

              {/* Admin Approval Notice */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Your request will be sent to the library administrator.
                Reservation is subject to approval.
              </div>

              {/* Reservation Error */}
              {reserveError && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{reserveError}</span>
                </div>
              )}

              {/* Modal Buttons */}
              <div className="flex gap-3 border-t border-slate-100 pt-4">

                <button
                  type="button"
                  onClick={closeReservation}
                  disabled={reserving}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={reserving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {reserving ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <BookmarkPlus size={17} />
                      Confirm Reservation
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
