
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users, UserPlus, Search, GraduationCap, BookOpen, CheckCircle2,
  Mail, Phone, Eye, Pencil, Trash2, AlertCircle, RefreshCw, X,
  Building2, Hash, CalendarDays, LoaderCircle, BookMarked,
} from "lucide-react";
import api from "../utils/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  studentId: "",
  phone: "",
  department: "",
};

const departments = [
  "Computer Science",
  "Information Technology",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics",
  "Management",
  "Other",
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [borrowWarning, setBorrowWarning] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [studentForm, setStudentForm] = useState(initialForm);
  const [formError, setFormError] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

const getBorrowCounts = async () => {
  const firstResponse = await api("/borrows?page=1&limit=100");

  const firstBorrows =
    firstResponse.borrows ||
    firstResponse.data?.borrows ||
    [];

  const totalPages = Number(
    firstResponse.totalPages ||
    firstResponse.data?.totalPages ||
    1
  );

  let allBorrows = [...firstBorrows];

  for (let page = 2; page <= totalPages; page++) {
    const response = await api(`/borrows?page=${page}&limit=100`);

    const pageBorrows =
      response.borrows ||
      response.data?.borrows ||
      [];

    allBorrows = [...allBorrows, ...pageBorrows];
  }

  const counts = {};

  allBorrows.forEach((borrow) => {
    const studentId =
      borrow.student?._id ||
      borrow.student ||
      borrow.studentId;

    const status = String(borrow.status || "").toLowerCase();

    if (
      studentId &&
      (status === "issued" || status === "overdue")
    ) {
      counts[String(studentId)] =
        (counts[String(studentId)] || 0) + 1;
    }
  });

  return counts;
};


  const loadStudents = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");
      setBorrowWarning("");

      const studentResponse = await api("/students");

      const studentList =
        studentResponse.students ||
        studentResponse.data?.students ||
        [];

      let borrowCounts = {};

    try {
  borrowCounts = await getBorrowCounts();
} catch (borrowError) {
  console.error("BORROW COUNT ERROR:", borrowError);

  setBorrowWarning(
    `Books issued count error: ${borrowError.message}`
  );
}

      const formattedStudents = studentList.map((student) => ({
        id: student.studentId || student._id,
        mongoId: student._id,
        name: student.name || "Unknown Student",
        email: student.email || "",
        phone: student.phone || "Not provided",
        course: student.department || "Not assigned",
        year: student.year || "Not provided",
        issued: borrowCounts[String(student._id)] ?? 0,
        status: student.isActive === false ? "Inactive" : "Active",
        joined: student.createdAt,
      }));

      setStudents(formattedStudents);
    } catch (err) {
      setError(err.message || "Unable to load students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadStudents(false);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        student.name,
        student.email,
        student.id,
        student.course,
        student.phone,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesStatus =
        statusFilter === "All" || student.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  const totalStudents = students.length;
  const activeStudents = students.filter(
    (student) => student.status === "Active"
  ).length;
  const inactiveStudents = totalStudents - activeStudents;
  const totalIssuedBooks = students.reduce(
    (total, student) => total + (student.issued || 0),
    0
  );

  const departmentCount = new Set(
    students.map((student) => student.course)
  ).size;

  const handleAddStudent = async (e) => {
    e.preventDefault();

    try {
      setSavingStudent(true);
      setFormError("");

      const response = await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(studentForm),
      });

      if (response.success === false) {
        throw new Error(response.message || "Registration failed.");
      }

      setShowAddModal(false);
      setStudentForm(initialForm);
      await loadStudents(false);
    } catch (err) {
      setFormError(err.message || "Unable to add student.");
    } finally {
      setSavingStudent(false);
    }
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditError("");
    setShowEditModal(true);
  };

  const handleEditStudent = async (e) => {
    e.preventDefault();

    try {
      setSavingEdit(true);
      setEditError("");

      const response = await api(`/students/${editingStudent.mongoId}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editingStudent.name,
          email: editingStudent.email,
          phone: editingStudent.phone,
          studentId: editingStudent.id,
          department: editingStudent.course,
        }),
      });

      if (response.success === false) {
        throw new Error(response.message || "Update failed.");
      }

      setShowEditModal(false);
      setEditingStudent(null);
      await loadStudents(false);
    } catch (err) {
      setEditError(err.message || "Unable to update student.");
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteModal = (student) => {
    setDeletingStudent(student);
    setDeleteError("");
    setShowDeleteModal(true);
  };

  const handleDeleteStudent = async () => {
    try {
      setDeleteLoading(true);
      setDeleteError("");

      const response = await api(`/students/${deletingStudent.mongoId}`, {
        method: "DELETE",
      });

      if (response.success === false) {
        throw new Error(response.message || "Delete failed.");
      }

      setShowDeleteModal(false);
      setDeletingStudent(null);
      await loadStudents(false);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete student.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100";

  const closeAllModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setSelectedStudent(null);
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-purple-600">
            Library Management
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Students Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage student profiles and track issued books.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadStudents(false)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-60"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => {
              setFormError("");
              setStudentForm(initialForm);
              setShowAddModal(true);
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
          >
            <UserPlus size={17} />
            Add Student
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Students",
            value: totalStudents,
            icon: Users,
            color: "bg-purple-100 text-purple-600",
          },
          {
            label: "Active Students",
            value: activeStudents,
            icon: CheckCircle2,
            color: "bg-green-100 text-green-600",
          },
          {
            label: "Books Issued",
            value: totalIssuedBooks,
            icon: BookOpen,
            color: "bg-orange-100 text-orange-600",
          },
          {
            label: "Departments",
            value: departmentCount,
            icon: Building2,
            color: "bg-pink-100 text-pink-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {item.value}
                  </h2>
                </div>
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Errors and warnings */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
          <button
            onClick={() => loadStudents()}
            className="ml-auto font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {borrowWarning && (
        <div className="flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
          <AlertCircle size={17} />
          {borrowWarning}
        </div>
      )}

      {/* Students table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">All Students</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredStudents.length} students found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-purple-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle className="animate-spin text-purple-600" size={32} />
            <p className="text-sm text-gray-500">Loading students...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="rounded-full bg-purple-50 p-4 text-purple-500">
              <Users size={30} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-900">
              No students found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or add a new student.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Student ID</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Books Issued</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.mongoId}
                    className="transition hover:bg-purple-50/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {student.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {student.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {student.course}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1.5 text-sm font-semibold text-orange-700">
                        <BookOpen size={15} />
{student.issued}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          student.status === "Active"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          title="View Student"
                          onClick={() => setSelectedStudent(student)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-purple-100 hover:text-purple-700"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit Student"
                          onClick={() => openEditModal(student)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title="Delete Student"
                          onClick={() => openDeleteModal(student)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          Showing {filteredStudents.length} of {totalStudents} students
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Add New Student
                </h2>
                <p className="text-xs text-gray-500">
                  Enter student registration details
                </p>
              </div>
              <button onClick={closeAllModals} className="text-gray-400 hover:text-gray-700">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Full Name</label>
                  <input
                    required
                    className={inputClass}
                    placeholder="Enter full name"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Student ID</label>
                  <input
                    required
                    className={inputClass}
                    placeholder="Enter student ID"
                    value={studentForm.studentId}
                    onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Email</label>
                  <input
                    required
                    type="email"
                    className={inputClass}
                    placeholder="student@email.com"
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Phone</label>
                  <input
                    className={inputClass}
                    placeholder="Phone number"
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Department</label>
                  <select
                    required
                    className={inputClass}
                    value={studentForm.department}
                    onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                  >
                    <option value="">Select department</option>
                    {departments.map((department) => (
                      <option key={department} value={department}>{department}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">Password</label>
                  <input
                    required
                    type="password"
                    minLength={6}
                    className={inputClass}
                    placeholder="Create password"
                    value={studentForm.password}
                    onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  />
                </div>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{formError}</p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={closeAllModals} className="rounded-xl border px-5 py-2.5 text-sm font-semibold">
                  Cancel
                </button>
                <button disabled={savingStudent} className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60">
                  {savingStudent && <LoaderCircle size={16} className="animate-spin" />}
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <h2 className="text-lg font-bold">Edit Student</h2>
              <button onClick={closeAllModals}><X size={21} /></button>
            </div>

            <form onSubmit={handleEditStudent} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Full Name", "name"],
                  ["Student ID", "id"],
                  ["Email", "email"],
                  ["Phone", "phone"],
                ].map(([label, field]) => (
                  <div key={field}>
                    <label className="mb-1.5 block text-sm font-medium">{label}</label>
                    <input
                      required={field !== "phone"}
                      type={field === "email" ? "email" : "text"}
                      className={inputClass}
                      value={editingStudent[field] || ""}
                      onChange={(e) => setEditingStudent({
                        ...editingStudent,
                        [field]: e.target.value,
                      })}
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium">Department</label>
                  <select
                    className={inputClass}
                    value={editingStudent.course}
                    onChange={(e) => setEditingStudent({
                      ...editingStudent,
                      course: e.target.value,
                    })}
                  >
                    {departments.map((department) => (
                      <option key={department} value={department}>{department}</option>
                    ))}
                    {!departments.includes(editingStudent.course) && (
                      <option value={editingStudent.course}>{editingStudent.course}</option>
                    )}
                  </select>
                </div>
              </div>

              {editError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{editError}</p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={closeAllModals} className="rounded-xl border px-5 py-2.5 text-sm font-semibold">
                  Cancel
                </button>
                <button disabled={savingEdit} className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                  {savingEdit && <LoaderCircle size={16} className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteModal && deletingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold">Delete Student?</h2>
            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <strong>{deletingStudent.name}</strong>? This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{deleteError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button onClick={closeAllModals} className="flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold">
                Cancel
              </button>
              <button
                onClick={handleDeleteStudent}
                disabled={deleteLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleteLoading && <LoaderCircle size={16} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Student Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b p-5">
              <h2 className="font-bold text-gray-900">Student Details</h2>
              <button onClick={() => setSelectedStudent(null)} className="text-gray-400 hover:text-gray-700">
                <X size={21} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-2xl font-bold text-purple-700">
                  {selectedStudent.name.charAt(0).toUpperCase()}
                </div>
                <h3 className="mt-3 text-xl font-bold text-gray-900">{selectedStudent.name}</h3>
                <span className={`mt-2 rounded-full px-3 py-1 text-xs font-semibold ${
                  selectedStudent.status === "Active"
                    ? "bg-green-50 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}>
                  {selectedStudent.status}
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  [Hash, "Student ID", selectedStudent.id],
                  [Mail, "Email", selectedStudent.email],
                  [Phone, "Phone", selectedStudent.phone],
                  [GraduationCap, "Department", selectedStudent.course],
                  [BookMarked, "Currently Issued", `${selectedStudent.issued} books`],
                  [CalendarDays, "Joined On", formatDate(selectedStudent.joined)],
                ].map(([Icon, label, value]) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="break-words text-sm font-medium text-gray-900">{value || "Not provided"}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="mt-6 w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
