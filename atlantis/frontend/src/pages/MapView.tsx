import { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { motion } from "framer-motion";
import { Layers, Filter } from "lucide-react";
import { useDetections } from "../hooks/useDetections";
import { OBJECT_COLORS, OBJECT_LABELS, PRIORITY_COLORS } from "../utils/format";
import DetectionDrawer from "../components/DetectionDrawer";
import type { Detection } from "../utils/types";
import { useTheme } from "../context/ThemeContext";
import "leaflet/dist/leaflet.css";

const LAYERS = [
  { key: "detections", label: "Detections", default: true },
  { key: "coral", label: "Coral Reefs", default: false },
  { key: "lanes", label: "Shipping Lanes", default: false },
  { key: "fishing", label: "Fishing Zones", default: false },
  { key: "protected", label: "Protected Areas", default: false },
];

const OBJECT_FILTERS = ["ghost_net", "shipwreck", "pipe", "cylinder", "unknown"] as const;

export default function MapView() {
  const { theme } = useTheme();
  const { data: detections, isLoading } = useDetections();
  const [activeLayers, setActiveLayers] = useState<string[]>(["detections"]);
  const [typeFilter, setTypeFilter] = useState<string[]>([...OBJECT_FILTERS]);
  const [selected, setSelected] = useState<Detection | null>(null);
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);

  const filtered = useMemo(
    () => (detections ?? []).filter((d) => typeFilter.includes(d.object_type)),
    [detections, typeFilter]
  );

  function toggleLayer(key: string) {
    setActiveLayers((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function toggleType(type: string) {
    setTypeFilter((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">Map View</h1>
          <p className="text-sm text-ink-500 mt-0.5">{filtered.length} detections plotted across active surveys</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-atl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-300 mb-3">
              <Layers size={14} /> Layers
            </div>
            <div className="space-y-2">
              {LAYERS.map((l) => (
                <label key={l.key} className="flex items-center justify-between text-sm cursor-pointer">
                  <span className="text-ink-300">{l.label}</span>
                  <input
                    type="checkbox"
                    checked={activeLayers.includes(l.key)}
                    onChange={() => toggleLayer(l.key)}
                    className="accent-accent w-3.5 h-3.5"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-atl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-300 mb-3">
              <Filter size={14} /> Object Type
            </div>
            <div className="space-y-2">
              {OBJECT_FILTERS.map((t) => (
                <label key={t} className="flex items-center justify-between text-sm cursor-pointer">
                  <span className="flex items-center gap-2 text-ink-300">
                    <span className="w-2 h-2 rounded-full" style={{ background: OBJECT_COLORS[t] }} />
                    {OBJECT_LABELS[t]}
                  </span>
                  <input
                    type="checkbox"
                    checked={typeFilter.includes(t)}
                    onChange={() => toggleType(t)}
                    className="accent-accent w-3.5 h-3.5"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-3 rounded-atl border border-border overflow-hidden h-[540px] relative"
        >
          {!isLoading && (
            <MapContainer
              center={[8.6, 78.0]}
              zoom={8}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
                url={
                  theme === "light"
                    ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                }
              />
              <FlyTo target={flyTarget} />
              {activeLayers.includes("detections") &&
                filtered.map((d) => (
                  <CircleMarker
                    key={d.id}
                    center={[d.latitude, d.longitude]}
                    radius={d.priority === "high" ? 9 : d.priority === "medium" ? 7 : 6}
                    pathOptions={{
                      color: OBJECT_COLORS[d.object_type],
                      fillColor: OBJECT_COLORS[d.object_type],
                      fillOpacity: 0.55,
                      weight: 2,
                    }}
                    eventHandlers={{ click: () => setSelected(d) }}
                  >
                    <Popup>
                      <div style={{ minWidth: 160 }}>
                        <p style={{ fontWeight: 600, marginBottom: 4 }}>{OBJECT_LABELS[d.object_type]}</p>
                        <p style={{ fontSize: 12, color: "#A9BBCE", margin: 0 }}>
                          Confidence: {(d.confidence * 100).toFixed(0)}%
                        </p>
                        <p style={{ fontSize: 12, color: PRIORITY_COLORS[d.priority], margin: "2px 0 0" }}>
                          {d.priority.toUpperCase()} priority
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
            </MapContainer>
          )}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-ink-500 text-sm">
              Loading survey map…
            </div>
          )}
        </motion.div>
      </div>

      <DetectionDrawer
        detection={selected}
        onClose={() => setSelected(null)}
        onViewOnMap={(d) => setFlyTarget([d.latitude, d.longitude])}
      />
    </div>
  );
}

function FlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap();
  if (target) {
    map.flyTo(target, 12, { duration: 1.2 });
  }
  return null;
}
