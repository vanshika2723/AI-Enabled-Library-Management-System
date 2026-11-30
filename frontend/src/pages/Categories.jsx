
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Tag,
  BookOpen,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  FolderOpen,
  AlertCircle,
  CheckCircle2,
  Layers,
  CalendarDays,
} from "lucide-react";
import api from "../utils/api";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH CATEGORIES
  const fetchCategories = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api("/categories");
      setCategories(response.categories || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // SEARCH
  const filteredCategories = useMemo(() => {
    const query = search.toLowerCase().trim();

    return categories.filter(
      (category) =>
        category.name?.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query)
    );
  }, [categories, search]);

  // TOTAL BOOKS
  const totalBooks = categories.reduce(
    (total, category) => total + (category.bookCount || 0),
    0
  );

  const emptyCategories = categories.filter(
    (category) => (category.bookCount || 0) === 0
  ).length;

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingCategory(null);
    setForm({ name: "", description: "" });
    setError("");
    setModalOpen(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setError("");
    setModalOpen(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingCategory(null);
    setForm({ name: "", description: "" });
    setError("");
  };

  // SAVE CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
      };

      if (editingCategory) {
        await api(`/categories/${editingCategory._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setSuccess(
        editingCategory
          ? "Category updated successfully!"
          : "Category added successfully!"
      );

      setModalOpen(false);
      setEditingCategory(null);
      setForm({ name: "", description: "" });

      await fetchCategories(true);
    } catch (err) {
      setError(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE CATEGORY
  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);
      setError("");
      setSuccess("");

      await api(`/categories/${category._id}`, {
        method: "DELETE",
      });

      setSuccess(`${category.name} deleted successfully!`);
      await fetchCategories(true);
    } catch (err) {
      setError(err.message || "Failed to delete category.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    {
      label: "Total Categories",
      value: categories.length,
      icon: Tag,
      color: "bg-purple-100 text-purple-700",
    },
    {
      label: "Books Categorized",
      value: totalBooks,
      icon: BookOpen,
      color: "bg-indigo-100 text-indigo-700",
    },
    {
      label: "Empty Categories",
      value: emptyCategories,
      icon: FolderOpen,
      color: "bg-violet-100 text-violet-700",
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9ff] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FolderOpen size={16} />
              <span>Library Management</span>
              <span>/</span>
              <span className="font-medium text-purple-600">Categories</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Category Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Organize books into categories and manage your library collection.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow-lg shadow-purple-200 transition hover:bg-purple-700 active:scale-[0.98]"
          >
            <Plus size={19} />
            Add Category
          </button>
        </div>

        {/* SUCCESS */}
        {success && (
          <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              {success}
            </div>
            <button onClick={() => setSuccess("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* ERROR */}
        {error && !modalOpen && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SEARCH + REFRESH */}
        <div className="flex flex-col gap-3 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#faf9ff] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <button
            onClick={() => fetchCategories(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 px-4 py-3 text-sm font-semibold text-purple-700 transition hover:bg-purple-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* CATEGORY TABLE */}
        <div className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-purple-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                All Categories
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredCategories.length} categories found
              </p>
            </div>

            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <Layers size={19} />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <div className="flex items-center gap-3 text-purple-600">
                <RefreshCw className="animate-spin" size={20} />
                Loading categories...
              </div>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
              <div className="rounded-full bg-purple-50 p-4 text-purple-600">
                <FolderOpen size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                No categories found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {search
                  ? "Try searching with another keyword."
                  : "Start by adding your first book category."}
              </p>

              {!search && (
                <button
                  onClick={openAddModal}
                  className="mt-4 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-purple-700"
                >
                  Add your first category
                </button>
              )}
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-purple-50/70 text-xs uppercase tracking-wider text-purple-700">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Description</th>
                      <th className="px-6 py-4 font-semibold">Books</th>
                      <th className="px-6 py-4 font-semibold">Created</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-purple-50">
                    {filteredCategories.map((category) => (
                      <tr
                        key={category._id}
                        className="transition hover:bg-purple-50/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-purple-100 p-2.5 text-purple-700">
                              <Tag size={18} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {category.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                Library category
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-xs px-6 py-4">
                          <p className="truncate text-sm text-slate-500">
                            {category.description || "No description"}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-100 px-3 py-1.5 text-sm font-semibold text-purple-700">
                            <BookOpen size={15} />
                            {category.bookCount || 0}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-500">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays size={15} className="text-purple-400" />
                            {category.createdAt
                              ? new Date(category.createdAt).toLocaleDateString()
                              : "—"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(category)}
                              title="Edit category"
                              className="rounded-lg border border-purple-200 p-2 text-purple-600 transition hover:bg-purple-100"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(category)}
                              disabled={deletingId === category._id}
                              title="Delete category"
                              className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === category._id ? (
                                <RefreshCw size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredCategories.map((category) => (
                  <div
                    key={category._id}
                    className="rounded-xl border border-purple-100 bg-white p-4 transition hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                          <Tag size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-800">
                            {category.name}
                          </h3>
                          <p className="mt-1 break-words text-xs text-slate-500">
                            {category.description || "No description"}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-lg bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">
                        {category.bookCount || 0} Books
                      </span>
                    </div>

                    <div className="mt-4 flex justify-end gap-2 border-t border-purple-50 pt-3">
                      <button
                        onClick={() => openEditModal(category)}
                        className="flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-sm font-medium text-purple-700 transition hover:bg-purple-50"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(category)}
                        disabled={deletingId === category._id}
                        className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === category._id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Trash2 size={15} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-purple-100 p-5">
              <div>
                <div className="mb-2 inline-flex rounded-lg bg-purple-100 p-2 text-purple-700">
                  <Tag size={18} />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingCategory
                    ? "Update category information."
                    : "Create a category for your library books."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-purple-50 hover:text-purple-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Computer Science"
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Write a short description..."
                  rows={4}
                  maxLength={500}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-purple-100 transition hover:bg-purple-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      {editingCategory ? "Update Category" : "Save Category"}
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
