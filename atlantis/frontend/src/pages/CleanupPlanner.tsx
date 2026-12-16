import { useState } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip as LeafletTooltip } from "react-leaflet";
import { Route as RouteIcon, Fuel, Clock, Milestone, Loader2 } from "lucide-react";
import { useDetections } from "../hooks/useDetections";
import { api } from "../services/api";
import { OBJECT_COLORS, OBJECT_LABELS } from "../utils/format";
import type { RouteResult } from "../utils/types";
import Skeleton from "../components/Skeleton";
import { useTheme } from "../context/ThemeContext";
import "leaflet/dist/leaflet.css";

export default function CleanupPlanner() {
  const { theme } = useTheme();
  const { data: detections, isLoading } = useDetections({ priority: undefined });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  const candidates = (detections ?? []).filter((d) => d.priority !== "low").slice(0, 14);

  function toggle(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setRoute(null);
  }

  async function optimize() {
    if (selectedIds.length < 2) return;
    setOptimizing(true);
    const result = await api.planRoute(selectedIds);
    setRoute(result);
    setOptimizing(false);
  }

  const routeLine = route?.stops.map((s) => [s.latitude, s.longitude] as [number, number]) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">Cleanup Route Planner</h1>
          <p className="text-sm text-ink-500 mt-0.5">Select medium/high priority sites, then optimize the collection path</p>
        </div>
        <button
          onClick={optimize}
          disabled={selectedIds.length < 2 || optimizing}
          className="flex items-center justify-center gap-2 bg-accent text-abyss font-medium text-sm px-5 py-2.5 rounded-xl hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {optimizing ? <Loader2 size={15} className="animate-spin" /> : <RouteIcon size={15} />}
          Optimize Route
        </button>
      </div>

      {route && (
        <div className="grid grid-cols-3 gap-4">
          <StatCard icon={Milestone} label="Total Distance" value={`${route.total_distance_km} km`} delay={0} />
          <StatCard icon={Fuel} label="Fuel Saved" value={`${route.estimated_fuel_saved_l} L`} delay={0.05} />
          <StatCard icon={Clock} label="Est. Time" value={`${route.estimated_time_hr} hr`} delay={0.1} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Site selector */}
        <div className="rounded-atl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">Priority Sites</h3>
            <span className="text-xs text-ink-500">{selectedIds.length} selected</span>
          </div>
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)
              : candidates.map((d) => (
                  <label
                    key={d.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3 cursor-pointer hover:border-accent/30 transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(d.id)}
                      onChange={() => toggle(d.id)}
                      className="accent-accent w-3.5 h-3.5 shrink-0"
                    />
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: OBJECT_COLORS[d.object_type] }} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink-100 truncate">{OBJECT_LABELS[d.object_type]}</p>
                      <p className="text-[11px] text-ink-500 font-mono">
                        {d.latitude.toFixed(3)}, {d.longitude.toFixed(3)}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-ink-500 shrink-0">{d.hazard_score.toFixed(0)}</span>
                  </label>
                ))}
          </div>
        </div>

        {/* Map + order */}
        <div className="lg:col-span-2 space-y-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-atl border border-border overflow-hidden h-[380px]"
          >
            <MapContainer center={[8.6, 78.0]} zoom={8} style={{ height: "100%", width: "100%" }} zoomControl={false}>
              <TileLayer
                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                url={
                  theme === "light"
                    ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                }
              />
              {candidates
                .filter((d) => selectedIds.includes(d.id))
                .map((d) => (
                  <CircleMarker
                    key={d.id}
                    center={[d.latitude, d.longitude]}
                    radius={7}
                    pathOptions={{ color: OBJECT_COLORS[d.object_type], fillColor: OBJECT_COLORS[d.object_type], fillOpacity: 0.6, weight: 2 }}
                  >
                    <LeafletTooltip permanent direction="top" offset={[0, -8]} className="!bg-transparent !border-0 !text-[10px] !text-white !shadow-none">
                      {OBJECT_LABELS[d.object_type]}
                    </LeafletTooltip>
                  </CircleMarker>
                ))}
              {routeLine.length > 1 && (
                <Polyline positions={routeLine} pathOptions={{ color: "#2EA8FF", weight: 3, dashArray: "6 6" }} />
              )}
            </MapContainer>
          </motion.div>

          {route && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-atl border border-border bg-card p-5"
            >
              <h3 className="text-sm font-semibold text-white mb-3">Collection Order</h3>
              <div className="space-y-1.5">
                {route.stops.map((s) => (
                  <div key={s.detection_id} className="flex items-center gap-3 text-sm py-1.5">
                    <span className="w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center text-[11px] text-accent font-medium shrink-0">
                      {s.order}
                    </span>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: OBJECT_COLORS[s.object_type as keyof typeof OBJECT_COLORS] }} />
                    <span className="text-ink-100 flex-1">{OBJECT_LABELS[s.object_type as keyof typeof OBJECT_LABELS]}</span>
                    <span className="text-ink-500 text-xs font-mono">+{s.leg_distance_km} km</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, delay }: { icon: any; label: string; value: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="rounded-atl border border-border bg-card p-5 flex items-center gap-4"
    >
      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
        <Icon size={18} className="text-accent" />
      </div>
      <div>
        <p className="text-xs text-ink-500">{label}</p>
        <p className="text-lg font-semibold text-white">{value}</p>
      </div>
    </motion.div>
  );
}
