import type { ObjectType, Priority } from "./types";

export const OBJECT_LABELS: Record<ObjectType, string> = {
  ghost_net: "Ghost Net",
  shipwreck: "Shipwreck",
  pipe: "Pipe",
  cylinder: "Cylinder",
  unknown: "Unknown",
};

export const OBJECT_COLORS: Record<ObjectType, string> = {
  ghost_net: "#E74C3C",
  shipwreck: "#7C5CFF",
  pipe: "#F39C12",
  cylinder: "#2EA8FF",
  unknown: "#748AA1",
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: "#2ECC71",
  medium: "#F39C12",
  high: "#E74C3C",
};

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatCoord(lat: number, lng: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}
