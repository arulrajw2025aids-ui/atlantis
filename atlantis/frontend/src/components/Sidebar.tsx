import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Radar, MapPinned, ShieldAlert, Route, FileBarChart2,
  Settings, Anchor, ChevronsLeft, ChevronsRight, LogOut,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/sonar", label: "Sonar Analysis", icon: Radar },
  { to: "/app/map", label: "Map View", icon: MapPinned },
  { to: "/app/risk", label: "Risk Center", icon: ShieldAlert },
  { to: "/app/cleanup", label: "Cleanup Planner", icon: Route },
  { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <motion.aside
        animate={{ width: collapsed ? 76 : 244 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={clsx(
          "fixed lg:sticky top-0 h-screen z-50 border-r border-border bg-card flex flex-col shrink-0",
          "transition-transform lg:transition-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple flex items-center justify-center shrink-0">
            <Anchor size={16} className="text-abyss" strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <span className="font-semibold tracking-tight text-white text-[15px] whitespace-nowrap">
              ATLANTIS
            </span>
          )}
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group relative",
                  isActive
                    ? "bg-accent/10 text-accent"
                    : "text-ink-300 hover:bg-secondary hover:text-ink-100"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-accent rounded-full"
                    />
                  )}
                  <item.icon size={17} className="shrink-0" />
                  {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-ink-500 hover:text-danger hover:bg-danger/10 transition-all text-xs group"
          >
            <LogOut size={16} className="shrink-0 group-hover:-translate-x-0.5 transition-transform" />
            {!collapsed && <span className="whitespace-nowrap">Logout</span>}
          </button>

          <button
            onClick={onToggle}
            className="hidden lg:flex items-center gap-2 w-full px-3 py-2 rounded-xl text-ink-500 hover:text-ink-100 hover:bg-secondary transition-all text-xs"
          >
            {collapsed ? <ChevronsRight size={15} /> : <><ChevronsLeft size={15} /> Collapse</>}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
