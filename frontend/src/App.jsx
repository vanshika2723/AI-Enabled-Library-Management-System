
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Categories from "./pages/Categories";
import Students from "./pages/Students";
import BorrowManagement from "./pages/BorrowManagement";
import ReturnsOverdue from "./pages/ReturnsOverdue";
import ReservationManagement from "./pages/ReservationManagement";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import StudentDashboard from "./pages/StudentDashboard";
import StudentBooks from "./pages/StudentBooks";
import MyBorrowedBooks from "./pages/MyBorrowedBooks";
import MyReservations from "./pages/MyReservations";

import AIAssistant from "./pages/AIAssistant";
import PersonalizedRecommendations from "./pages/PersonalizedRecommendations";

// AUTHENTICATION HELPERS
function getUser() {
  try {
    return JSON.parse(
      localStorage.getItem("smartlib_user") || "null"
    );
  } catch {
    return null;
  }
}

function getUserRole() {
  return getUser()?.role || null;
}

function getDashboardPath() {
  const role = getUserRole();

  if (role === "admin") return "/dashboard";
  if (role === "student") return "/student-dashboard";

  return "/login";
}

function isAuthenticated() {
  const token = localStorage.getItem("smartlib_token");
  const role = getUserRole();

  return Boolean(
    token && ["admin", "student"].includes(role)
  );
}

// PUBLIC ROUTE GUARD
function PublicOnlyRoute({ children }) {
  if (isAuthenticated()) {
    return <Navigate to={getDashboardPath()} replace />;
  }

  return children;
}

// CUSTOM 404 PAGE
function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf9ff] px-4">
      <div className="w-full max-w-lg rounded-3xl border border-purple-100 bg-white p-10 text-center shadow-xl shadow-purple-100/50">

        <div className="mb-5 text-7xl font-black text-purple-600">
          404
        </div>

        <h1 className="text-2xl font-black text-slate-900">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          The page you are looking for does not exist or may have
          been moved.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center justify-center rounded-xl bg-purple-600 px-7 py-3 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-purple-700"
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        {/* PROTECTED APPLICATION */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>

            {/* ADMIN ROUTES */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              <Route
                path="/books"
                element={<Books />}
              />

              <Route
                path="/categories"
                element={<Categories />}
              />

              <Route
                path="/students"
                element={<Students />}
              />

              <Route
                path="/borrow-management"
                element={<BorrowManagement />}
              />

              <Route
                path="/returns-overdue"
                element={<ReturnsOverdue />}
              />

              <Route
                path="/reservation-management"
                element={<ReservationManagement />}
              />

              <Route
                path="/reports"
                element={<Reports />}
              />

              <Route
                path="/settings"
                element={<Settings />}
              />

            </Route>

            {/* STUDENT ROUTES */}
            <Route element={<ProtectedRoute allowedRoles={["student"]} />}>

              <Route
                path="/student-dashboard"
                element={<StudentDashboard />}
              />

              <Route
                path="/student-books"
                element={<StudentBooks />}
              />

              <Route
                path="/my-borrowed-books"
                element={<MyBorrowedBooks />}
              />

              <Route
                path="/my-reservations"
                element={<MyReservations />}
              />

            </Route>

            {/* ADMIN + STUDENT ROUTES */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["admin", "student"]} />
              }
            >

              <Route
                path="/ai-assistant"
                element={<AIAssistant />}
              />

              <Route
                path="/ai-recommendations"
                element={<PersonalizedRecommendations />}
              />

            </Route>

          </Route>
        </Route>

        {/* 404 ROUTE */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
