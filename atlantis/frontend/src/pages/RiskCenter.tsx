import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Legend,
} from "recharts";
import { useDetections } from "../hooks/useDetections";
import { OBJECT_COLORS, OBJECT_LABELS, PRIORITY_COLORS, timeAgo } from "../utils/format";
import Skeleton from "../components/Skeleton";
import { useTheme } from "../context/ThemeContext";

export default function RiskCenter() {
  const { theme } = useTheme();
  const { data: detections, isLoading } = useDetections();
  const dets = detections ?? [];

  const tooltipStyle = {
    background: theme === "light" ? "#FFFFFF" : "#0D1B2A",
    border: theme === "light" ? "1px solid #E2E8F0" : "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    fontSize: 12,
    color: theme === "light" ? "#0F172A" : "#EAF1F8",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
  };

  const priorityData = ["high", "medium", "low"].map((p) => ({
    name: p,
    value: dets.filter((d) => d.priority === p).length,
    color: PRIORITY_COLORS[p as "high" | "medium" | "low"],
  }));

  const typeData = Object.entries(
    dets.reduce((acc, d) => {
      acc[d.object_type] = (acc[d.object_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([type, count]) => ({ type: OBJECT_LABELS[type as keyof typeof OBJECT_LABELS], count, fill: OBJECT_COLORS[type as keyof typeof OBJECT_COLORS] }));

  const riskFactors = [
    { name: "Confidence ≥ 85%", pct: dets.length ? (dets.filter((d) => d.confidence >= 0.85).length / dets.length) * 100 : 0 },
    { name: "Near Shipping Lane", pct: dets.length ? (dets.filter((d) => d.near_shipping_lane).length / dets.length) * 100 : 0 },
    { name: "Marine Habitat", pct: dets.length ? (dets.filter((d) => d.marine_habitat).length / dets.length) * 100 : 0 },
    { name: "Large Size (>30m)", pct: dets.length ? (dets.filter((d) => d.estimated_size > 30).length / dets.length) * 100 : 0 },
  ];

  const highPriority = [...dets].sort((a, b) => b.hazard_score - a.hazard_score).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white tracking-tight">Risk Center</h1>
        <p className="text-sm text-ink-500 mt-0.5">Composite hazard analytics across all survey regions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Priority distribution */}
        <Card title="Risk Distribution" delay={0}>
          {isLoading ? <Skeleton className="h-56" /> : (
            <div className="h-56 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={priorityData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex justify-center gap-4 mt-2">
            {priorityData.map((p) => (
              <div key={p.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                <span className="text-ink-300 capitalize">{p.name}</span>
                <span className="text-ink-500">({p.value})</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Object categories */}
        <Card title="Object Categories" delay={0.05} span2>
          {isLoading ? <Skeleton className="h-56" /> : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="type" tick={{ fill: "#748AA1", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.08)" }} tickLine={false} />
                  <YAxis tick={{ fill: "#748AA1", fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Risk factors */}
        <Card title="Risk Factors" delay={0.1}>
          <div className="space-y-4">
            {riskFactors.map((f) => (
              <div key={f.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-ink-300">{f.name}</span>
                  <span className="text-ink-500 font-mono">{f.pct.toFixed(0)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.pct}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full bg-purple"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Priority score list */}
        <Card title="Highest Priority Detections" delay={0.15} span2>
          {isLoading ? (
            <Skeleton className="h-56" />
          ) : (
            <div className="space-y-2">
              {highPriority.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full" style={{ background: OBJECT_COLORS[d.object_type] }} />
                    <div>
                      <p className="text-sm text-ink-100">{OBJECT_LABELS[d.object_type]}</p>
                      <p className="text-[11px] text-ink-500">{timeAgo(d.created_at)} · {d.estimated_size}m</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:block">
                      <div className="h-full rounded-full" style={{ width: `${d.hazard_score}%`, background: PRIORITY_COLORS[d.priority] }} />
                    </div>
                    <span className="text-xs font-mono text-ink-300 w-10 text-right">{d.hazard_score.toFixed(0)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children, delay, span2 }: { title: string; children: React.ReactNode; delay: number; span2?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`rounded-atl border border-border bg-card p-5 ${span2 ? "lg:col-span-2" : ""}`}
    >
      <h3 className="text-sm font-semibold text-white mb-4">{title}</h3>
      {children}
    </motion.div>
  );
}
