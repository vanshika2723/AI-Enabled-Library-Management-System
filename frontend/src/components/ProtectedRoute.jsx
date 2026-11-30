
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("smartlib_token");

  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("smartlib_user") || "null"
    );
  } catch {
    user = null;
  }

  // Authentication check
  if (!token || !user || !user.role) {
    localStorage.removeItem("smartlib_token");
    localStorage.removeItem("smartlib_user");

    return <Navigate to="/login" replace />;
  }

  // Role authorization check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "student") {
      return <Navigate to="/student-dashboard" replace />;
    }

    if (user.role === "admin") {
      return <Navigate to="/dashboard" replace />;
    }

    localStorage.removeItem("smartlib_token");
    localStorage.removeItem("smartlib_user");

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
