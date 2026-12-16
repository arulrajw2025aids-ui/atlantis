import { AnimatePresence, motion } from "framer-motion";
import { X, Download, MapPin, Eye, Scan } from "lucide-react";
import type { Detection } from "../utils/types";
import { OBJECT_COLORS, OBJECT_LABELS, PRIORITY_COLORS, formatCoord, timeAgo } from "../utils/format";

export default function DetectionDrawer({
  detection,
  onClose,
  onViewOnMap,
}: {
  detection: Detection | null;
  onClose: () => void;
  onViewOnMap?: (d: Detection) => void;
}) {
  return (
    <AnimatePresence>
      {detection && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed right-0 top-0 h-screen w-full max-w-md bg-card border-l border-border z-50 overflow-y-auto"
          >
            <div className="sticky top-0 glass border-b border-border p-5 flex items-center justify-between">
              <h2 className="font-semibold text-white">Detection Details</h2>
              <button onClick={onClose} className="text-ink-500 hover:text-ink-100">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Simulated sonar snapshot with bbox */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary border border-border">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "repeating-linear-gradient(0deg, rgba(46,168,255,0.05) 0px, rgba(46,168,255,0.05) 2px, transparent 2px, transparent 4px)",
                  }}
                />
                <div
                  className="absolute border-2 rounded"
                  style={{
                    borderColor: OBJECT_COLORS[detection.object_type],
                    left: `${detection.bbox_x * 100}%`,
                    top: `${detection.bbox_y * 100}%`,
                    width: `${detection.bbox_w * 100}%`,
                    height: `${detection.bbox_h * 100}%`,
                  }}
                >
                  <span
                    className="absolute -top-6 left-0 text-[10px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap"
                    style={{ background: OBJECT_COLORS[detection.object_type], color: "#07111F" }}
                  >
                    {OBJECT_LABELS[detection.object_type]} · {(detection.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: OBJECT_COLORS[detection.object_type] }} />
                  <span className="font-semibold text-white">{OBJECT_LABELS[detection.object_type]}</span>
                </div>
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ color: PRIORITY_COLORS[detection.priority], background: `${PRIORITY_COLORS[detection.priority]}1A` }}
                >
                  {detection.priority.toUpperCase()} PRIORITY
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Confidence" value={`${(detection.confidence * 100).toFixed(1)}%`} />
                <Field label="Hazard Score" value={`${detection.hazard_score.toFixed(1)} / 100`} />
                <Field label="Estimated Size" value={`${detection.estimated_size} m`} />
                <Field label="Detected" value={timeAgo(detection.created_at)} />
              </div>

              <Field label="Coordinates" value={formatCoord(detection.latitude, detection.longitude)} full />

              <div>
                <p className="text-xs text-ink-500 mb-2">Risk Factors</p>
                <div className="flex flex-wrap gap-2">
                  <Tag active={detection.near_shipping_lane} label="Shipping Lane" />
                  <Tag active={detection.near_coral_reef} label="Coral Reef" />
                  <Tag active={detection.marine_habitat} label="Marine Habitat" />
                </div>
              </div>

              <div className="rounded-xl bg-secondary border border-border p-4">
                <p className="text-xs font-medium text-ink-300 mb-2 flex items-center gap-1.5">
                  <Scan size={13} /> Why detected
                </p>
                <ul className="text-xs text-ink-500 space-y-1.5 leading-relaxed">
                  <li>• Acoustic shadow signature consistent with {OBJECT_LABELS[detection.object_type].toLowerCase()}</li>
                  <li>• Return shape matches trained segmentation profile</li>
                  <li>• Confidence exceeds {`>`}55% filtering threshold</li>
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => onViewOnMap?.(detection)}
                  className="flex-1 flex items-center justify-center gap-2 bg-accent text-abyss font-medium text-sm py-2.5 rounded-xl hover:brightness-110 transition-all"
                >
                  <MapPin size={15} /> View on Map
                </button>
                <button
                  onClick={() => {
                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(detection, null, 2));
                    const downloadAnchor = document.createElement("a");
                    downloadAnchor.setAttribute("href", dataStr);
                    downloadAnchor.setAttribute("download", `detection_${detection.id.slice(0, 8)}.json`);
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 border border-border text-ink-100 font-medium text-sm py-2.5 rounded-xl hover:bg-secondary transition-all"
                >
                  <Download size={15} /> Download
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <p className="text-[11px] text-ink-500 mb-0.5">{label}</p>
      <p className="text-sm text-ink-100 font-medium font-mono">{value}</p>
    </div>
  );
}

function Tag({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={
        "text-xs px-2.5 py-1 rounded-full border " +
        (active
          ? "border-warning/40 text-warning bg-warning/10"
          : "border-border text-ink-500")
      }
    >
      {active ? <Eye size={11} className="inline mr-1 -mt-0.5" /> : null}
      {label}
    </span>
  );
}
