
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  History,
  Sparkles,
  Brain,
  Library,
  ChevronRight,
  LogOut,
  BookmarkPlus,
  ClipboardList,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    path: "/student-dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Browse Books",
    path: "/student-books",
    icon: BookmarkPlus,
  },
  {
    name: "My Borrowed Books",
    path: "/my-borrowed-books",
    icon: BookOpen,
  },
  {
    name: "Borrowing History",
    path: "/my-borrowed-books",
    icon: History,
  },
  {
    name: "My Reservations",
    path: "/my-reservations",
    icon: ClipboardList,
  },
];

const aiNavigation = [
  {
    name: "AI Library Assistant",
    path: "/ai-assistant",
    icon: Sparkles,
  },
  {
    name: "AI Recommendations",
    path: "/ai-recommendations",
    icon: Brain,
  },
];

export default function StudentSidebar({ onClose }) {
  const navigate = useNavigate();

  let user = {};

  try {
    user = JSON.parse(
      localStorage.getItem("smartlib_user") || "{}"
    );
  } catch {
    user = {};
  }

  const studentName = user?.name?.trim() || "Student";

  const studentInitials = studentName
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("smartlib_token");
    localStorage.removeItem("smartlib_user");
    sessionStorage.clear();

    onClose?.();

    navigate("/login", { replace: true });
  };

  const renderNavigation = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.name}
          to={item.path}
          onClick={onClose}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-200"
                : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={19}
                className={
                  isActive
                    ? "text-white"
                    : "text-slate-400 transition group-hover:text-violet-600"
                }
              />

              <span className="flex-1">{item.name}</span>

              {isActive && (
                <ChevronRight
                  size={15}
                  className="text-white"
                />
              )}
            </>
          )}
        </NavLink>
      );
    });

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">

      {/* Logo */}
      <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-slate-100 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-lg shadow-violet-200">
          <Library size={21} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            SmartLib <span className="text-violet-600">AI</span>
          </h1>

          <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-400">
            Student Portal
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6">

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-slate-400">
          My Library
        </p>

        <nav className="space-y-1">
          {renderNavigation(navigation)}
        </nav>

        <p className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-violet-500">
          Artificial Intelligence
        </p>

        <nav className="space-y-1">
          {renderNavigation(aiNavigation)}
        </nav>
      </div>

      {/* AI Card */}
      <div className="m-4 overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-800 p-4 text-white shadow-lg shadow-violet-200">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles size={19} />

          <span className="text-sm font-semibold">
            SmartLib AI
          </span>
        </div>

        <p className="text-xs leading-5 text-violet-100">
          Discover books and get personalized reading recommendations.
        </p>

        <button
          type="button"
          onClick={() => {
            navigate("/ai-assistant");
            onClose?.();
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
        >
          Explore AI Assistant
          <Sparkles size={14} />
        </button>
      </div>

      {/* Student Profile */}
      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-xl p-2">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            {studentInitials || "ST"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">
              {studentName}
            </p>

            <p className="text-xs text-slate-500">
              Library Student
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
