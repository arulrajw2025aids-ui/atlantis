import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, FileSpreadsheet, FileJson, Download, MapPinned } from "lucide-react";
import { useDetections, useSurveys } from "../hooks/useDetections";
import { OBJECT_COLORS, OBJECT_LABELS, PRIORITY_COLORS } from "../utils/format";
import Skeleton from "../components/Skeleton";

export default function Reports() {
  const { data: surveys, isLoading: surveysLoading } = useSurveys();
  const { data: detections, isLoading } = useDetections();
  const [selectedSurvey, setSelectedSurvey] = useState<string>("all");

  const filtered = (detections ?? []).filter(
    (d) => selectedSurvey === "all" || d.survey_id === selectedSurvey
  );

  function downloadCsv() {
    try {
      const link = document.createElement("a");
      link.href = "/api/reports/csv";
      link.setAttribute("download", "atlantis_detections.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      window.open("/api/reports/csv", "_blank");
    }
  }

  function downloadJson() {
    try {
      const link = document.createElement("a");
      link.href = "/api/reports/json";
      link.setAttribute("download", "atlantis_detections.json");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      window.open("/api/reports/json", "_blank");
    }
  }

  function downloadPdf() {
    const id = selectedSurvey !== "all" ? selectedSurvey : surveys?.[0]?.id;
    if (id) {
      window.open(`/api/reports/pdf/${id}`, "_blank");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white tracking-tight">Reports</h1>
          <p className="text-sm text-ink-500 mt-0.5">Generate government-grade survey documentation</p>
        </div>
        <select
          value={selectedSurvey}
          onChange={(e) => setSelectedSurvey(e.target.value)}
          className="bg-secondary border border-border rounded-xl px-4 py-2 text-sm text-ink-100 outline-none focus:border-accent/50"
        >
          <option value="all">All Surveys</option>
          {surveys?.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ExportCard icon={FileText} label="PDF Report" desc="Formatted document with map snapshot & tables" onClick={downloadPdf} accent="danger" />
        <ExportCard icon={FileSpreadsheet} label="CSV Export" desc="Raw detection data for spreadsheet analysis" onClick={downloadCsv} accent="success" />
        <ExportCard icon={FileJson} label="JSON Export" desc="Structured data for downstream integration" onClick={downloadJson} accent="accent" />
      </div>

      {/* Report preview */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-atl border border-border bg-white text-[#0D1B2A] overflow-hidden"
      >
        <div className="p-8 border-b border-[#D5DEE6]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0D1B2A] flex items-center justify-center">
                <MapPinned size={15} className="text-white" />
              </div>
              <span className="font-semibold tracking-tight">ATLANTIS</span>
            </div>
            <span className="text-xs text-[#4A5A6A] font-mono">
              GENERATED {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()}
            </span>
          </div>
          <h2 className="text-xl font-semibold mb-1">Marine Debris Intelligence Report</h2>
          <p className="text-sm text-[#4A5A6A]">
            {selectedSurvey === "all" ? "All active coastal surveys" : surveys?.find((s) => s.id === selectedSurvey)?.name}
          </p>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <PreviewStat label="Total Detections" value={filtered.length} />
            <PreviewStat label="High Priority" value={filtered.filter((d) => d.priority === "high").length} />
            <PreviewStat
              label="Avg. Confidence"
              value={`${filtered.length ? Math.round((filtered.reduce((a, d) => a + d.confidence, 0) / filtered.length) * 100) : 0}%`}
            />
          </div>
        </div>

        <div className="p-8">
          <h3 className="text-sm font-semibold mb-4 text-[#0D1B2A]">Detection Table</h3>
          {isLoading || surveysLoading ? (
            <Skeleton className="h-48" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-[#4A5A6A] border-b border-[#D5DEE6]">
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Confidence</th>
                    <th className="pb-2 font-medium">Coordinates</th>
                    <th className="pb-2 font-medium">Size (m)</th>
                    <th className="pb-2 font-medium">Hazard</th>
                    <th className="pb-2 font-medium">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 12).map((d) => (
                    <tr key={d.id} className="border-b border-[#EFF3F7] last:border-0">
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: OBJECT_COLORS[d.object_type] }} />
                          {OBJECT_LABELS[d.object_type]}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-xs">{(d.confidence * 100).toFixed(0)}%</td>
                      <td className="py-2.5 font-mono text-xs text-[#4A5A6A]">{d.latitude.toFixed(4)}, {d.longitude.toFixed(4)}</td>
                      <td className="py-2.5 font-mono text-xs">{d.estimated_size}</td>
                      <td className="py-2.5 font-mono text-xs">{d.hazard_score.toFixed(0)}</td>
                      <td className="py-2.5">
                        <span
                          className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                          style={{ color: "#fff", background: PRIORITY_COLORS[d.priority] }}
                        >
                          {d.priority.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length > 12 && (
                <p className="text-xs text-[#4A5A6A] mt-3">+ {filtered.length - 12} more rows in full export</p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function ExportCard({ icon: Icon, label, desc, onClick, accent }: any) {
  const colorMap: Record<string, string> = {
    danger: "text-danger bg-danger/10",
    success: "text-success bg-success/10",
    accent: "text-accent bg-accent/10",
  };
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      className="text-left rounded-atl border border-border bg-card p-5 hover:border-accent/30 transition-all group"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${colorMap[accent]}`}>
        <Icon size={18} />
      </div>
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-semibold text-white">{label}</h3>
        <Download size={14} className="text-ink-500 group-hover:text-accent transition-colors" />
      </div>
      <p className="text-xs text-ink-500 leading-relaxed">{desc}</p>
    </motion.button>
  );
}

function PreviewStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-[#748AA1]">{label}</p>
      <p className="text-lg font-semibold text-[#0D1B2A]">{value}</p>
    </div>
  );
}
