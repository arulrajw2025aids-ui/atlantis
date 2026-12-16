import { useState } from "react";
import { motion } from "framer-motion";
import { User, Bell, Shield, Palette, Check, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const SECTIONS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "security", label: "Security", icon: Shield },
  { key: "appearance", label: "Appearance", icon: Palette },
];

export default function Settings() {
  const [active, setActive] = useState("appearance");
  const [saved, setSaved] = useState(false);
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-ink-500 mt-0.5">Manage your workspace preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="rounded-atl border border-border bg-card p-3 h-fit">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setActive(s.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all mb-1 last:mb-0 ${
                active === s.key ? "bg-accent/10 text-accent font-medium" : "text-ink-300 hover:bg-secondary"
              }`}
            >
              <s.icon size={16} />
              {s.label}
            </button>
          ))}
        </div>

        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-3 rounded-atl border border-border bg-card p-6"
        >
          {active === "profile" && (
            <div className="space-y-4 max-w-md">
              <h3 className="text-sm font-semibold text-white mb-4">Profile Information</h3>
              <Field
                label="Full Name"
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
              <Field
                label="Email"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
              />
              <Field label="Role" defaultValue={user.role} disabled />
              <Field label="Region Assignment" defaultValue="Tamil Nadu Coastal Command" />
            </div>
          )}

          {active === "notifications" && (
            <div className="space-y-1 max-w-md">
              <h3 className="text-sm font-semibold text-white mb-4">Notification Preferences</h3>
              <Toggle label="High-risk detection alerts" defaultChecked />
              <Toggle label="Survey completion notices" defaultChecked />
              <Toggle label="Weekly summary digest" />
              <Toggle label="Route optimization updates" defaultChecked />
            </div>
          )}

          {active === "security" && (
            <div className="space-y-4 max-w-md">
              <h3 className="text-sm font-semibold text-white mb-4">Security</h3>
              <Field label="Current Password" type="password" defaultValue="••••••••" />
              <Field label="New Password" type="password" placeholder="Enter new password" />
              <Toggle label="Two-factor authentication" defaultChecked />
            </div>
          )}

          {active === "appearance" && (
            <div className="space-y-4 max-w-lg">
              <div>
                <h3 className="text-sm font-semibold text-white mb-1">Appearance</h3>
                <p className="text-xs text-ink-500 mb-4">Select your interface display theme</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Deep Ocean (Dark) Theme */}
                <div
                  onClick={() => setTheme("dark")}
                  className={`rounded-xl border-2 p-4 cursor-pointer transition-all relative ${
                    theme === "dark"
                      ? "border-accent bg-abyss/80 shadow-glow"
                      : "border-border bg-secondary/40 hover:border-accent/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Moon size={16} className="text-accent" />
                      <span className="text-xs font-semibold text-white">Deep Ocean</span>
                    </div>
                    {theme === "dark" && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-accent bg-accent/15 px-2 py-0.5 rounded-full">
                        <Check size={12} /> Active
                      </span>
                    )}
                  </div>
                  {/* Theme Mockup Preview */}
                  <div className="h-20 rounded-lg bg-[#07111F] border border-white/10 p-2 flex flex-col justify-between mb-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-2 rounded bg-accent/40" />
                      <div className="w-4 h-4 rounded-full bg-accent/30" />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="h-8 rounded bg-[#0D1B2A] border border-white/5" />
                      <div className="h-8 rounded bg-[#0D1B2A] border border-white/5" />
                      <div className="h-8 rounded bg-[#0D1B2A] border border-white/5" />
                    </div>
                  </div>
                  <p className="text-[11px] text-ink-500 leading-tight">
                    Low-light tactical navy theme optimized for continuous maritime watch.
                  </p>
                </div>

                {/* Light Theme */}
                <div
                  onClick={() => setTheme("light")}
                  className={`rounded-xl border-2 p-4 cursor-pointer transition-all relative ${
                    theme === "light"
                      ? "border-accent bg-white/95 shadow-glow"
                      : "border-border bg-secondary/40 hover:border-accent/40"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sun size={16} className="text-[#0284C7]" />
                      <span className="text-xs font-semibold text-ink-100">Light Theme</span>
                    </div>
                    {theme === "light" && (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-[#0284C7] bg-[#0284C7]/15 px-2 py-0.5 rounded-full">
                        <Check size={12} /> Active
                      </span>
                    )}
                  </div>
                  {/* Theme Mockup Preview */}
                  <div className="h-20 rounded-lg bg-[#F4F7FB] border border-slate-300 p-2 flex flex-col justify-between mb-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-2 rounded bg-[#0284C7]/60" />
                      <div className="w-4 h-4 rounded-full bg-[#0284C7]/40" />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="h-8 rounded bg-white border border-slate-200" />
                      <div className="h-8 rounded bg-white border border-slate-200" />
                      <div className="h-8 rounded bg-white border border-slate-200" />
                    </div>
                  </div>
                  <p className="text-[11px] text-ink-500 leading-tight">
                    High-clarity daylight theme designed for operations reporting and office analysis.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-5 border-t border-border">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-accent text-abyss font-medium text-sm px-5 py-2.5 rounded-xl hover:brightness-110 transition-all shadow-sm"
            >
              {saved ? <><Check size={15} /> Saved</> : "Save Changes"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Field({ label, defaultValue = "", value, onChange, type = "text", disabled = false, placeholder = "" }: any) {
  return (
    <div>
      <label className="text-xs font-medium text-ink-300 mb-1.5 block">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-ink-100 outline-none focus:border-accent/50 focus:ring-2 focus:ring-accent/20 transition-all disabled:opacity-50"
      />
    </div>
  );
}

function Toggle({ label, defaultChecked = false }: { label: string; defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <label className="flex items-center justify-between py-2.5 cursor-pointer">
      <span className="text-sm text-ink-300">{label}</span>
      <button
        type="button"
        onClick={() => setChecked((c) => !c)}
        className={`w-10 h-5.5 rounded-full transition-all relative ${checked ? "bg-accent" : "bg-secondary border border-border"}`}
        style={{ height: 22, width: 40 }}
      >
        <motion.span
          animate={{ x: checked ? 20 : 2 }}
          transition={{ duration: 0.2 }}
          className="absolute top-0.5 w-4 h-4 rounded-full bg-white block"
        />
      </button>
    </label>
  );
}
