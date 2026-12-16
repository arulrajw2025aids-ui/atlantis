import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Menu, Wifi, WifiOff, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { api } from "../services/api";

export default function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const [time, setTime] = useState(new Date());
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let mounted = true;
    const checkStatus = async () => {
      const isOk = await api.checkHealth();
      if (mounted) setBackendOnline(isOk);
    };
    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="h-16 glass border-b border-border sticky top-0 z-30 flex items-center justify-between px-5 lg:px-7">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden text-ink-300 hover:text-ink-100 transition-colors">
          <Menu size={20} />
        </button>
        <div className="hidden md:flex items-center gap-2 text-xs text-ink-500">
          {backendOnline === null ? (
            <span className="flex items-center gap-1.5 text-ink-300">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" /> Checking Backend...
            </span>
          ) : backendOnline ? (
            <span className="flex items-center gap-1.5 text-success font-medium">
              <Wifi size={13} /> Backend Connected
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-warning font-medium">
              <WifiOff size={13} /> Mock Mode (Backend Offline)
            </span>
          )}
          <span className="text-border">|</span>
          <span className="font-mono">
            {time.toLocaleTimeString("en-IN", { hour12: false })} IST
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
          className="p-2 rounded-xl text-ink-300 hover:text-ink-100 hover:bg-secondary/70 transition-colors"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notification Bell */}
        <button className="relative p-2 rounded-xl text-ink-300 hover:text-ink-100 hover:bg-secondary/70 transition-colors">
          <Bell size={17} />
          <span className="absolute 1.5 top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple to-accent flex items-center justify-center text-xs font-semibold text-white shadow-sm">
            {user.initials || "RM"}
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium text-ink-100 leading-tight">{user.name}</p>
            <p className="text-[11px] text-ink-500 leading-tight">{user.role}</p>
          </div>
        </div>

        {/* Logout Button in Dashboard Navbar */}
        <button
          onClick={handleLogout}
          title="Sign out of Atlantis"
          className="flex items-center gap-1.5 ml-1 px-3 py-1.5 rounded-xl text-xs font-medium text-ink-300 hover:text-danger hover:bg-danger/10 border border-border transition-all group"
        >
          <LogOut size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
