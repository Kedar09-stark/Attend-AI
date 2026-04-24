import { Outlet, Link, useLocation } from "react-router";
import { LayoutDashboard, UserPlus, Camera, FileText, BarChart3 } from "lucide-react";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/register", label: "Register Student", icon: UserPlus },
    { path: "/attendance", label: "Attendance", icon: Camera },
    { path: "/records", label: "Records", icon: FileText },
    { path: "/reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen bg-zinc-50">
      <aside className="w-64 bg-white border-r border-zinc-200">
        <div className="p-6 border-b border-zinc-200">
          <h1 className="text-zinc-900">Attendance System</h1>
        </div>
        <nav className="p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
