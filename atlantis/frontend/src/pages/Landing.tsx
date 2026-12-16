import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Waves, Radar, ShieldCheck, MapPinned, FileBarChart2, Route as RouteIcon,
  ArrowRight, Anchor, LogOut, LayoutDashboard, Sun, Moon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const FEATURES = [
  {
    icon: Radar,
    title: "Sonar Detection Pipeline",
    desc: "OpenCV preprocessing feeds a YOLO detection and segmentation stack that flags ghost nets, wrecks, pipes and unidentified hazards from raw sonar returns.",
  },
  {
    icon: MapPinned,
    title: "Live Survey Mapping",
    desc: "Every detection is geotagged and plotted against shipping lanes, coral reefs and protected zones on an interactive chart.",
  },
  {
    icon: ShieldCheck,
    title: "Automated Risk Scoring",
    desc: "A composite hazard model weighs confidence, size, and ecological proximity to rank cleanup priority from low to high.",
  },
  {
    icon: RouteIcon,
    title: "Cleanup Route Planning",
    desc: "Optimized collection paths minimize distance and fuel burn across multi-site debris fields.",
  },
  {
    icon: FileBarChart2,
    title: "Field-Ready Reporting",
    desc: "Generate government-grade PDF, CSV and JSON survey reports with map snapshots and full detection tables.",
  },
  {
    icon: Waves,
    title: "Multi-Region Coverage",
    desc: "Built for continuous coastal operations — from Kanyakumari to Rameswaram — with per-survey coverage tracking.",
  },
];

const STACK = [
  "React 19", "FastAPI", "PostGIS", "YOLOv8", "OpenCV", "Docker",
];

export default function Landing() {
  const { isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-abyss text-ink-100 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple flex items-center justify-center">
              <Anchor size={16} className="text-abyss" strokeWidth={2.5} />
            </div>
            <span className="font-semibold tracking-tight text-[15px]">ATLANTIS</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-ink-300">
            <a href="#features" className="hover:text-ink-100 transition-colors">Platform</a>
            <a href="#technology" className="hover:text-ink-100 transition-colors">Technology</a>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
              className="p-2 rounded-xl text-ink-300 hover:text-ink-100 hover:bg-secondary/70 transition-colors"
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/app/dashboard"
                  className="flex items-center gap-1.5 text-sm font-medium bg-accent text-abyss px-4 py-2 rounded-full hover:brightness-110 transition-all shadow-glow"
                >
                  <LayoutDashboard size={15} />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 text-xs font-medium text-ink-300 hover:text-danger bg-secondary/80 hover:bg-danger/10 border border-border px-3 py-2 rounded-full transition-all group"
                  title="Sign out of Atlantis"
                >
                  <LogOut size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium bg-accent text-abyss px-4 py-2 rounded-full hover:brightness-110 transition-all"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-40 pb-28 px-6">
        <SonarBackground />

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 text-xs font-medium text-accent bg-accent/10 border border-accent/20 rounded-full px-3 py-1.5 mb-7"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Marine Intelligence Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.08] text-white"
          >
            See what's beneath
            <br />
            <span className="text-ink-300">before it becomes a hazard.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-6 text-lg text-ink-300 max-w-2xl mx-auto leading-relaxed"
          >
            ATLANTIS turns raw sonar sweeps into geotagged, risk-scored debris
            intelligence — built for Coast Guard, Navy, and marine research
            operations running continuous coastal surveys.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-10 flex items-center justify-center gap-4"
          >
            <Link
              to={isAuthenticated ? "/app/dashboard" : "/login"}
              className="group inline-flex items-center gap-2 bg-accent text-abyss font-medium px-6 py-3.5 rounded-full hover:brightness-110 hover:scale-[1.02] transition-all shadow-glow"
            >
              Launch Intelligence Platform
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-24 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-14">
            <h2 className="text-3xl font-semibold text-white tracking-tight">
              One platform, the full survey lifecycle
            </h2>
            <p className="mt-3 text-ink-300 leading-relaxed">
              From raw sonar upload to a dispatched cleanup crew, ATLANTIS
              covers every stage of marine debris operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.06 }}
                className="rounded-atl border border-border bg-card p-6 hover:border-accent/30 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-4">
                  <f.icon size={18} className="text-accent" />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-ink-300 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section id="technology" className="relative py-24 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          <div>
            <h2 className="text-3xl font-semibold text-white tracking-tight mb-4">
              Production-grade detection stack
            </h2>
            <p className="text-ink-300 leading-relaxed mb-6">
              Sonar imagery is denoised and contrast-enhanced in OpenCV,
              passed through a YOLO detection and segmentation model, then
              geotagged and scored through a composite hazard model — all
              exposed via a documented FastAPI service.
            </p>
            <div className="flex flex-wrap gap-2">
              {STACK.map((s) => (
                <span
                  key={s}
                  className="text-xs font-medium text-ink-300 border border-border rounded-full px-3 py-1.5 bg-secondary/50"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-atl border border-border bg-card p-8">
            <PipelinePreview />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-ink-500">
          <div className="flex items-center gap-2">
            <Anchor size={14} />
            <span>ATLANTIS Marine Intelligence</span>
          </div>
          <span>Built for coastal debris survey operations</span>
        </div>
      </footer>
    </div>
  );
}

function SonarBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 900px 500px at 50% -10%, rgba(46,168,255,0.14), transparent 60%)",
        }}
      />
      <div className="absolute left-1/2 top-16 -translate-x-1/2 w-[640px] h-[640px] opacity-50">
        <div className="absolute inset-0 rounded-full border border-accent/10" />
        <div className="absolute inset-[15%] rounded-full border border-accent/10" />
        <div className="absolute inset-[30%] rounded-full border border-accent/10" />
        <div className="absolute inset-[45%] rounded-full border border-accent/10" />
        <div
          className="absolute inset-0 rounded-full origin-center animate-sweep"
          style={{
            background: "conic-gradient(from 0deg, rgba(46,168,255,0.28), transparent 30%)",
          }}
        />
        {[
          { top: "22%", left: "58%" },
          { top: "62%", left: "30%" },
          { top: "48%", left: "72%" },
        ].map((pos, i) => (
          <span
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-accent"
            style={{ top: pos.top, left: pos.left }}
          >
            <span className="absolute inset-0 rounded-full bg-accent animate-sonarPulse" />
          </span>
        ))}
      </div>
    </div>
  );
}

function PipelinePreview() {
  const steps = ["Upload", "Preprocess", "Detect", "Segment", "Score"];
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-secondary border border-accent/30 flex items-center justify-center text-[11px] font-medium text-accent">
                {i + 1}
              </div>
              <span className="text-[11px] text-ink-500 whitespace-nowrap">{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-px bg-border mx-1.5 mt-[-16px]" />
            )}
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-secondary border border-border p-4 font-mono text-[11px] text-ink-300 leading-relaxed">
        <div className="text-success">→ 200 OK</div>
        <div>{"{"}</div>
        <div className="pl-3">"object_type": "ghost_net",</div>
        <div className="pl-3">"confidence": 0.912,</div>
        <div className="pl-3">"hazard_score": 78.4,</div>
        <div className="pl-3">"priority": "high"</div>
        <div>{"}"}</div>
      </div>
    </div>
  );
}
