import { motion } from "framer-motion";
import { Target, ShieldAlert, MapPinned, Flame } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import KPICard from "../components/KPICard";
import Skeleton from "../components/Skeleton";
import { useDashboard, useDetections } from "../hooks/useDetections";
import { OBJECT_COLORS, OBJECT_LABELS, PRIORITY_COLORS, timeAgo } from "../utils/format";
import type { Detection } from "../utils/types";
import { useTheme } from "../context/ThemeContext";

export default function Dashboard() {
  const { theme } = useTheme();
  const { data: stats, isLoading } = useDashboard();
  const { data: detections, isLoading: detLoading } = useDetections();

  const recent = (detections ?? []).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">Operations Overview</h1>
          <p className="text-sm text-ink-500 mt-0.5">Live status across all active coastal surveys</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />)
        ) : (
          <>
            <KPICard
              label="Total Detections"
              value={stats?.total_detections ?? 0}
              icon={Target}
              accent="accent"
              delay={0}
              trend="Across 4 active regions"
            />
            <KPICard
              label="High Risk Objects"
              value={stats?.high_risk_objects ?? 0}
              icon={ShieldAlert}
              accent="danger"
              delay={0.05}
              trend="Requires priority review"
            />
            <KPICard
              label="Survey Coverage"
              value={stats?.survey_coverage_km2 ?? 0}
              suffix=" km²"
              decimals={1}
              icon={MapPinned}
              accent="purple"
              delay={0.1}
              trend="Cumulative scanned area"
            />
            <KPICard
              label="Cleanup Priority"
              value={stats?.cleanup_priority_score ?? 0}
              suffix="/100"
              decimals={1}
              icon={Flame}
              accent="success"
              delay={0.15}
              trend="Average hazard score"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Trend chart */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-2 rounded-atl border border-border bg-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Detection Trend</h3>
              <p className="text-xs text-ink-500">Last 14 days across all surveys</p>
            </div>
          </div>
          <div className="h-64">
            {isLoading ? (
              <Skeleton className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.trend ?? []}>
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2EA8FF" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2EA8FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={theme === "light" ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)"} vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#748AA1", fontSize: 11 }}
                    tickFormatter={(d) => d.slice(5)}
                    axisLine={{ stroke: theme === "light" ? "#E2E8F0" : "rgba(255,255,255,0.08)" }}
                    tickLine={false}
                  />
                  <YAxis tick={{ fill: "#748AA1", fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip
                    contentStyle={{
                      background: theme === "light" ? "#FFFFFF" : "#0D1B2A",
                      border: theme === "light" ? "1px solid #E2E8F0" : "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      fontSize: 12,
                      color: theme === "light" ? "#0F172A" : "#EAF1F8",
                      boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
                    }}
                    labelStyle={{ color: theme === "light" ? "#0F172A" : "#EAF1F8" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="detections"
                    stroke="#2EA8FF"
                    strokeWidth={2}
                    fill="url(#trendFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Object type breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-atl border border-border bg-card p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Object Categories</h3>
          <div className="space-y-3">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6" />)
              : Object.entries(stats?.detections_by_type ?? {}).map(([type, count]) => {
                  const total = Object.values(stats?.detections_by_type ?? {}).reduce((a, b) => a + b, 0) || 1;
                  const pct = (count / total) * 100;
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-ink-300">{OBJECT_LABELS[type as keyof typeof OBJECT_LABELS] ?? type}</span>
                        <span className="text-ink-500 font-mono">{count}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: 0.2 }}
                          className="h-full rounded-full"
                          style={{ background: OBJECT_COLORS[type as keyof typeof OBJECT_COLORS] ?? "#748AA1" }}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>
        </motion.div>
      </div>

      {/* Recent detections */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="rounded-atl border border-border bg-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Recent Detections</h3>
          <span className="text-xs text-ink-500">{detections?.length ?? 0} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-500 border-b border-border">
                <th className="pb-2.5 font-medium">Object</th>
                <th className="pb-2.5 font-medium">Confidence</th>
                <th className="pb-2.5 font-medium">Location</th>
                <th className="pb-2.5 font-medium">Priority</th>
                <th className="pb-2.5 font-medium text-right">Detected</th>
              </tr>
            </thead>
            <tbody>
              {detLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={5} className="py-2"><Skeleton className="h-8" /></td></tr>
                  ))
                : recent.map((d: Detection) => (
                    <tr key={d.id} className="border-b border-border/50 last:border-0 hover:bg-secondary/40 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: OBJECT_COLORS[d.object_type] }} />
                          <span className="text-ink-100">{OBJECT_LABELS[d.object_type]}</span>
                        </div>
                      </td>
                      <td className="py-3 text-ink-300 font-mono text-xs">{(d.confidence * 100).toFixed(0)}%</td>
                      <td className="py-3 text-ink-500 font-mono text-xs">
                        {d.latitude.toFixed(3)}, {d.longitude.toFixed(3)}
                      </td>
                      <td className="py-3">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{
                            color: PRIORITY_COLORS[d.priority],
                            background: `${PRIORITY_COLORS[d.priority]}1A`,
                          }}
                        >
                          {d.priority.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 text-right text-ink-500 text-xs">{timeAgo(d.created_at)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
