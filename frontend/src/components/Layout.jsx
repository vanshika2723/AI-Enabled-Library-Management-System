
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { X } from "lucide-react";

import Sidebar from "./Sidebar";
import StudentSidebar from "./StudentSidebar";
import Topbar from "./Topbar";

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  let user = {};

  try {
    user = JSON.parse(
      localStorage.getItem("smartlib_user") || "{}"
    );
  } catch {
    user = {};
  }

  const isStudent = user?.role === "student";

  const CurrentSidebar = isStudent
    ? StudentSidebar
    : Sidebar;

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC]">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-[#21143D]/40 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-purple-100 bg-white lg:block">
        <CurrentSidebar />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <CurrentSidebar onClose={closeSidebar} />

        {sidebarOpen && (
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Close sidebar"
            className="absolute -right-12 top-4 rounded-xl border border-purple-100 bg-white p-2.5 text-purple-700 shadow-lg transition hover:bg-purple-50"
          >
            <X size={20} />
          </button>
        )}
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:pl-64">

        {/* Top Navigation */}
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Page Content */}
        <main className="min-h-[calc(100vh-76px)] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">

          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>

        </main>

      </div>
    </div>
  );
}
