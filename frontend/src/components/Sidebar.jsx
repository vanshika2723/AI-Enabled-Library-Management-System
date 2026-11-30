
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowLeftRight,
  Clock,
  ChartNoAxesCombined,
  Settings,
  Library,
  Sparkles,
  Brain,
  BookmarkCheck,
  Tags,
  ChevronRight,
  LogOut,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Books", path: "/books", icon: BookOpen },
  { name: "Categories", path: "/categories", icon: Tags },
  { name: "Students", path: "/students", icon: Users },
  { name: "Borrow Management", path: "/borrow-management", icon: ArrowLeftRight },
  { name: "Returns & Overdue", path: "/returns-overdue", icon: Clock },
  { name: "Reservation Management", path: "/reservation-management", icon: BookmarkCheck },
];

const aiNavigation = [
  { name: "AI Library Assistant", path: "/ai-assistant", icon: Sparkles },
  { name: "AI Recommendations", path: "/ai-recommendations", icon: Brain },
];

const reportsNavigation = [
  { name: "Reports & Analytics", path: "/reports", icon: ChartNoAxesCombined },
];

export default function Sidebar({ onClose }) {
  const navigate = useNavigate();

  let user = {};

  try {
    user = JSON.parse(
      localStorage.getItem("smartlib_user") || "{}"
    );
  } catch {
    user = {};
  }

  const adminName = user?.name || "Administrator";

  const adminInitials = adminName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "AD";

  const handleLogout = () => {
    localStorage.removeItem("smartlib_token");
    localStorage.removeItem("smartlib_user");
    sessionStorage.clear();

    navigate("/login", { replace: true });
    onClose?.();
  };

  const renderNavigation = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={onClose}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
              isActive
                ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-200"
                : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={18}
                strokeWidth={isActive ? 2.5 : 2}
                className={
                  isActive
                    ? "text-white"
                    : "text-slate-400 transition-colors group-hover:text-violet-600"
                }
              />

              <span className="flex-1">
                {item.name}
              </span>

              {isActive && (
                <ChevronRight
                  size={16}
                  className="text-white/90"
                />
              )}
            </>
          )}
        </NavLink>
      );
    });

  return (
    <aside className="flex h-full w-64 flex-col border-r border-violet-100/80 bg-white">

      {/* Logo */}
      <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-violet-100 px-5">

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 text-white shadow-lg shadow-violet-200">
          <Library size={23} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            SmartLib <span className="text-violet-600">AI</span>
          </h1>

          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[1.7px] text-slate-400">
            Intelligent Library
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6">

        <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-400">
          Main Menu
        </p>

        <nav className="space-y-1.5">
          {renderNavigation(navigation)}
        </nav>

        <p className="mb-3 mt-8 flex items-center gap-2 px-3 text-[10px] font-extrabold uppercase tracking-[1.5px] text-violet-600">
          <Sparkles size={13} />
          Artificial Intelligence
        </p>

        <nav className="space-y-1.5">
          {renderNavigation(aiNavigation)}
        </nav>

        <p className="mb-3 mt-8 px-3 text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-400">
          Insights
        </p>

        <nav className="space-y-1.5">
          {renderNavigation(reportsNavigation)}
        </nav>

        <p className="mb-3 mt-8 px-3 text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-400">
          System
        </p>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all ${
              isActive
                ? "bg-violet-50 text-violet-700"
                : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
            }`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>
      </div>

      {/* AI Assistant Card */}
      <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-800 p-4 text-white shadow-lg shadow-violet-200">

        <div className="mb-3 flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/15">
            <Sparkles size={19} />
          </div>

          <span className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-violet-100">
            AI Powered
          </span>
        </div>

        <h3 className="text-sm font-bold">
          Your Smart Library
        </h3>

        <p className="mt-1.5 text-[11px] leading-5 text-violet-100">
          Discover books, explore recommendations and get intelligent assistance.
        </p>

        <button
          type="button"
          onClick={() => {
            navigate("/ai-assistant");
            onClose?.();
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-violet-700 transition-all hover:bg-violet-50 hover:shadow-md active:scale-95"
        >
          Explore AI Assistant
          <Sparkles size={14} />
        </button>
      </div>

      {/* Admin Profile */}
      <div className="border-t border-violet-100 p-4">

        <div className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-violet-50">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-purple-200 text-sm font-extrabold text-violet-700">
            {adminInitials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-800">
              {adminName}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <ShieldCheck size={12} className="text-violet-500" />
              Library Admin
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>

    </aside>
  );
}
