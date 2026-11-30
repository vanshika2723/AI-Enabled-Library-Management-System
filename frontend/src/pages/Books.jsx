
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  Eye,
  Library,
  CheckCircle2,
  BookMarked,
  AlertCircle,
  X,
  Loader2,
  RefreshCw,
  Users,
  CalendarDays,
} from "lucide-react";
import api from "../utils/api";

const emptyForm = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  publisher: "",
  publishedYear: "",
  totalCopies: 1,
  shelfLocation: "",
  description: "",
  coverImage: "",
  language: "English",
};

const getBookList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.books)) return response.books;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.books)) return response.data.books;
  return [];
};

const normalizeBook = (book) => ({
  ...book,
  id: book._id,
  total: Number(book.totalCopies ?? 0),
  available: Number(book.availableCopies ?? 0),
  shelf: book.shelfLocation || "—",
});

const getTomorrowDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Books() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modal, setModal] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Borrow states
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [dueDate, setDueDate] = useState(getTomorrowDate());
  const [issuing, setIssuing] = useState(false);
  const [borrowError, setBorrowError] = useState("");

  // Load books from database
  const loadBooks = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);

    setError("");

    try {
      const response = await api("/books");
      setBooks(getBookList(response).map(normalizeBook));
    } catch (err) {
      setError(err.message || "Unable to load books.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Load categories
  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);

    try {
      const response = await api("/categories");

      const categoryNames = (response.categories || [])
        .map((item) => item.name)
        .filter(Boolean);

      setCategories(categoryNames);
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  // Initial load + automatic refresh every 30 seconds
  useEffect(() => {
    loadBooks();
    loadCategories();

    const interval = setInterval(() => {
      loadBooks({ silent: true });
    }, 30000);

    return () => clearInterval(interval);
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
        category === "All Categories" || book.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [books, search, category]);

  // Inventory calculations
  const totalCopies = books.reduce(
    (sum, book) => sum + book.total,
    0
  );

  const availableCopies = books.reduce(
    (sum, book) => sum + book.available,
    0
  );

  const issuedCopies = Math.max(0, totalCopies - availableCopies);

  // Open Add Book modal
  const openAdd = () => {
    setForm(emptyForm);
    setSelectedBook(null);
    setModal("form");
    setError("");
  };

  // Open Edit Book modal
  const openEdit = (book) => {
    setSelectedBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      category: book.category || "",
      publisher: book.publisher || "",
      publishedYear: book.publishedYear || "",
      totalCopies: book.totalCopies ?? 1,
      shelfLocation: book.shelfLocation || "",
      description: book.description || "",
      coverImage: book.coverImage || "",
      language: book.language || "English",
    });

    setModal("form");
    setError("");
  };

  // Open View Book modal
  const openView = (book) => {
    setSelectedBook(book);
    setModal("view");
    setBorrowError("");
  };

  // Load active students
  const loadStudents = async () => {
    setStudentsLoading(true);
    setBorrowError("");

    try {
      const response = await api("/students?status=Active");

      const activeStudents = Array.isArray(response?.students)
        ? response.students.filter(
            (student) =>
              student.role === "student" &&
              student.isActive !== false
          )
        : [];

      setStudents(activeStudents);

      if (activeStudents.length === 0) {
        setBorrowError(
          "No active students found. Please register or activate a student first."
        );
      }
    } catch (err) {
      setBorrowError(err.message || "Unable to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  // Open Borrow modal
  const openBorrow = async () => {
    if (!selectedBook) return;

    if (selectedBook.availableCopies <= 0) {
      setBorrowError("This book is currently out of stock.");
      return;
    }

    setStudentId("");
    setDueDate(getTomorrowDate());
    setBorrowError("");
    setModal("borrow");

    await loadStudents();
  };

  // Issue book
  const handleIssueBook = async (e) => {
    e.preventDefault();

    if (!selectedBook?._id) {
      setBorrowError("Please select a valid book.");
      return;
    }

    if (!studentId) {
      setBorrowError("Please select a student.");
      return;
    }

    if (!dueDate || dueDate <= getTodayDate()) {
      setBorrowError("Please select a valid future due date.");
      return;
    }

    if (selectedBook.availableCopies <= 0) {
      setBorrowError("No copies are currently available.");
      return;
    }

    setIssuing(true);
    setBorrowError("");
    setError("");

    try {
      const response = await api("/borrows", {
        method: "POST",
        body: JSON.stringify({
          studentId,
          bookId: selectedBook._id,
          dueDate,
        }),
      });

      setModal("");
      setSelectedBook(null);
      setStudentId("");
      setDueDate(getTomorrowDate());

      setSuccess(response.message || "Book issued successfully!");

      await loadBooks();
    } catch (err) {
      setBorrowError(err.message || "Unable to issue this book.");
    } finally {
      setIssuing(false);
    }
  };

  // Form input change
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "totalCopies" || name === "publishedYear"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  // Add or update book
  const saveBook = async (e) => {
    e.preventDefault();

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (!form.title.trim() || !form.author.trim()) {
      setError("Book title and author are required.");
      return;
    }

    if (!Number.isInteger(Number(form.totalCopies)) || Number(form.totalCopies) < 1) {
      setError("Total copies must be at least 1.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        author: form.author.trim(),
        totalCopies: Number(form.totalCopies),
        publishedYear: form.publishedYear
          ? Number(form.publishedYear)
          : undefined,
      };

      if (selectedBook) {
        await api(`/books/${selectedBook._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/books", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      const wasEditing = Boolean(selectedBook);

      setModal("");
      setSelectedBook(null);
      setForm(emptyForm);

      setSuccess(
        wasEditing
          ? "Book updated successfully!"
          : "Book added successfully!"
      );

      await loadBooks();
    } catch (err) {
      setError(err.message || "Unable to save book.");
    } finally {
      setSaving(false);
    }
  };

  // Delete book
  const deleteBook = async (book) => {
    if (!window.confirm(`Delete "${book.title}" from the library?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api(`/books/${book._id}`, {
        method: "DELETE",
      });

      setSuccess("Book deleted successfully!");

      await loadBooks();
    } catch (err) {
      setError(err.message || "Unable to delete book.");
    }
  };

  // Stats card styles
  const colorMap = {
    violet: "bg-violet-100 text-violet-600",
    blue: "bg-blue-100 text-blue-600",
    emerald: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
  };

  const stats = [
    {
      title: "Total Titles",
      value: books.length,
      icon: Library,
      color: "violet",
    },
    {
      title: "Total Copies",
      value: totalCopies,
      icon: BookOpen,
      color: "blue",
    },
    {
      title: "Available Copies",
      value: availableCopies,
      icon: CheckCircle2,
      color: "emerald",
    },
    {
      title: "Issued Copies",
      value: issuedCopies,
      icon: BookMarked,
      color: "amber",
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-800">
              Books Library
            </h1>

            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
              LIVE DATA
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage your collection, inventory and book information.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadBooks()}
            disabled={loading}
            title="Refresh books"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={openAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-100 hover:bg-violet-700"
          >
            <Plus size={18} />
            Add New Book
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />

          <span className="flex-1">{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">{error}</div>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div
                className={`mb-4 inline-flex rounded-xl p-3 ${colorMap[stat.color]}`}
              >
                <Icon size={21} />
              </div>

              <p className="text-sm text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-800">
                {loading ? "—" : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Book Inventory */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-800">
            Book Inventory
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Browse and manage library books
          </p>

          {/* Search and Filter */}
          <div className="mt-4 flex flex-col gap-3 lg:flex-row">

            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, author or ISBN..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <div className="relative lg:w-56">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-violet-400"
              >
                <option value="All Categories">
                  All Categories
                </option>

                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Book</th>
                <th className="px-5 py-4 font-semibold">ISBN</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Copies</th>
                <th className="px-5 py-4 font-semibold">Availability</th>
                <th className="px-5 py-4 font-semibold">Shelf</th>
                <th className="px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {!loading &&
                filteredBooks.map((book) => (
                  <tr
                    key={book._id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <BookOpen size={20} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {book.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {book.author}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {book.isbn || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {book.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {book.total}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <span
                          className={`h-2 w-2 rounded-full ${
                            book.available > 0
                              ? "bg-emerald-500"
                              : "bg-rose-500"
                          }`}
                        />

                        <span
                          className={`text-xs font-semibold ${
                            book.available > 0
                              ? "text-emerald-600"
                              : "text-rose-600"
                          }`}
                        >
                          {book.available > 0
                            ? `${book.available} available`
                            : "Out of stock"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {book.total - book.available} issued
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {book.shelf}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">

                        <button
                          type="button"
                          title="View"
                          onClick={() => openView(book)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEdit(book)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          onClick={() => deleteBook(book)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {/* Loading */}
              {loading && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-violet-500"
                    />

                    <p className="mt-3 text-sm text-slate-500">
                      Loading books from database...
                    </p>
                  </td>
                </tr>
              )}

              {/* Empty State */}
              {!loading && filteredBooks.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <AlertCircle
                      className="mx-auto text-slate-300"
                      size={30}
                    />

                    <p className="mt-2 text-sm text-slate-500">
                      No books found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredBooks.length}
            </span>
            {" "}of{" "}
            <span className="font-semibold text-slate-700">
              {books.length}
            </span>
            {" "}titles
          </p>

          <span className="text-xs text-emerald-600">
            Connected to database
          </span>
        </div>
      </div>

      {/* Add / Edit Book Modal */}
      {modal === "form" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {selectedBook ? "Edit Book" : "Add New Book"}
                </h2>

                <p className="text-xs text-slate-500">
                  Book details and inventory information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModal("")}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveBook} className="space-y-4 p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["title", "Book Title", true],
                  ["author", "Author", true],
                  ["isbn", "ISBN", false],
                  ["category", "Category", true],
                  ["publisher", "Publisher", false],
                  ["publishedYear", "Published Year", false],
                  ["totalCopies", "Total Copies", true],
                  ["shelfLocation", "Shelf Location", false],
                  ["language", "Language", false],
                  ["coverImage", "Cover Image URL", false],
                ].map(([name, label, required]) => (
                  <div key={name}>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      {label}
                    </label>

                    {name === "category" ? (
                      <select
                        name={name}
                        value={form[name]}
                        onChange={handleFormChange}
                        className={inputClass}
                        required={required}
                        disabled={categoriesLoading}
                      >
                        <option value="">
                          {categoriesLoading
                            ? "Loading categories..."
                            : "Select a category"}
                        </option>

                        {form.category &&
                          !categories.includes(form.category) && (
                            <option value={form.category}>
                              {form.category} (Existing)
                            </option>
                          )}

                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        name={name}
                        type={
                          name === "publishedYear" ||
                          name === "totalCopies"
                            ? "number"
                            : "text"
                        }
                        min={name === "totalCopies" ? 1 : undefined}
                        value={form[name]}
                        onChange={handleFormChange}
                        className={inputClass}
                        required={required}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                  className={inputClass}
                  placeholder="Short description about the book..."
                />
              </div>

              {error && (
                <p className="text-sm text-rose-600">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">

                <button
                  type="button"
                  onClick={() => setModal("")}
                  className="rounded-xl border px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {selectedBook ? "Update Book" : "Add Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Book Modal */}
      {modal === "view" && selectedBook && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Book Details
              </h2>

              <button
                type="button"
                onClick={() => setModal("")}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <BookOpen size={28} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">
                  {selectedBook.title}
                </h3>

                <p className="text-sm text-slate-500">
                  {selectedBook.author}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                ["ISBN", selectedBook.isbn],
                ["Category", selectedBook.category],
                ["Publisher", selectedBook.publisher],
                ["Year", selectedBook.publishedYear],
                ["Total Copies", selectedBook.totalCopies],
                ["Available Copies", selectedBook.availableCopies],
                ["Shelf", selectedBook.shelfLocation],
                ["Language", selectedBook.language],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-slate-50 p-3"
                >
                  <p className="text-xs text-slate-400">
                    {label}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {value || "—"}
                  </p>
                </div>
              ))}
            </div>

            {selectedBook.description && (
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">
                  Description
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {selectedBook.description}
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">

              <button
                type="button"
                onClick={() => setModal("")}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                disabled={selectedBook.availableCopies <= 0}
                onClick={openBorrow}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <BookMarked size={17} />

                {selectedBook.availableCopies > 0
                  ? "Borrow Book"
                  : "Out of Stock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Borrow Book Modal */}
      {modal === "borrow" && selectedBook && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Issue Book
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Assign this book to an active student.
                </p>
              </div>

              <button
                type="button"
                disabled={issuing}
                onClick={() => setModal("view")}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Selected Book */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50 p-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-violet-600">
                <BookOpen size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-800">
                  {selectedBook.title}
                </p>

                <p className="text-xs text-slate-500">
                  {selectedBook.author}
                </p>

                <p className="mt-1 text-xs font-semibold text-emerald-600">
                  {selectedBook.availableCopies} copies available
                </p>
              </div>
            </div>

            <form
              onSubmit={handleIssueBook}
              className="mt-5 space-y-4"
            >

              {/* Student Selection */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Users size={16} className="text-violet-600" />
                  Select Student
                </label>

                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className={inputClass}
                  required
                  disabled={
                    studentsLoading ||
                    students.length === 0 ||
                    issuing
                  }
                >
                  <option value="">
                    {studentsLoading
                      ? "Loading students..."
                      : students.length === 0
                        ? "No active students available"
                        : "Choose a student"}
                  </option>

                  {students.map((student) => (
                    <option
                      key={student._id}
                      value={student._id}
                    >
                      {student.name} — {student.studentId || student.email}
                    </option>
                  ))}
                </select>

                {studentsLoading && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-violet-600">
                    <Loader2
                      size={13}
                      className="animate-spin"
                    />
                    Fetching active students...
                  </p>
                )}
              </div>

              {/* Due Date */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <CalendarDays size={16} className="text-violet-600" />
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  min={getTomorrowDate()}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={inputClass}
                  required
                  disabled={issuing}
                />

                <p className="mt-1 text-xs text-slate-400">
                  Select a future date for returning this book.
                </p>
              </div>

              {/* Borrow Error */}
              {borrowError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{borrowError}</span>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 border-t border-slate-100 pt-4">

                <button
                  type="button"
                  disabled={issuing}
                  onClick={() => setModal("view")}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    issuing ||
                    studentsLoading ||
                    students.length === 0 ||
                    !studentId
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {issuing ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Issuing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      Confirm Issue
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
