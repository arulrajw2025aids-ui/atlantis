import type { Detection, DashboardStats, Survey, ObjectType, Priority } from "./types";

const REGIONS: Record<string, [number, number]> = {
  Kanyakumari: [8.0883, 77.5385],
  Tuticorin: [8.7642, 78.1348],
  Rameswaram: [9.2876, 79.3129],
  Vizhinjam: [8.3778, 76.995],
};

const OBJECT_TYPES: ObjectType[] = ["ghost_net", "shipwreck", "pipe", "cylinder", "unknown"];
const WEIGHTS = [0.32, 0.14, 0.22, 0.18, 0.14];

function weightedPick<T>(items: T[], weights: number[]): T {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += weights[i];
    if (r <= acc) return items[i];
  }
  return items[items.length - 1];
}

function seedRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const rand = seedRandom(42);

function genDetection(i: number, region: string): Detection {
  const [baseLat, baseLng] = REGIONS[region];
  const objectType = weightedPick(OBJECT_TYPES, WEIGHTS);
  const confidence = Number((0.6 + rand() * 0.38).toFixed(3));
  const sizeRanges: Record<ObjectType, [number, number]> = {
    ghost_net: [3, 40],
    shipwreck: [15, 90],
    pipe: [5, 60],
    cylinder: [1, 6],
    unknown: [1, 20],
  };
  const [lo, hi] = sizeRanges[objectType];
  const size = Number((lo + rand() * (hi - lo)).toFixed(1));

  const nearLane = rand() < 0.3;
  const nearReef = rand() < 0.28;
  const habitat = rand() < 0.34;
  const baseRisk: Record<ObjectType, number> = {
    ghost_net: 0.8, shipwreck: 0.55, pipe: 0.5, cylinder: 0.65, unknown: 0.6,
  };
  const sizeFactor = Math.min(size / 90, 1);
  let score =
    (confidence * 20 + sizeFactor * 20 + (nearLane ? 22 : 0) + (nearReef ? 20 : 0) + (habitat ? 18 : 0)) *
    (baseRisk[objectType] + 0.35);
  score = Math.min(Math.max(score, 0), 100);
  const priority: Priority = score >= 60 ? "high" : score >= 34 ? "medium" : "low";

  const daysAgo = Math.floor(rand() * 20);
  const created = new Date();
  created.setDate(created.getDate() - daysAgo);

  return {
    id: `mock-${region}-${i}`,
    survey_id: `survey-${region}`,
    object_type: objectType,
    confidence,
    latitude: Number((baseLat + (rand() - 0.5) * 0.14).toFixed(6)),
    longitude: Number((baseLng + (rand() - 0.5) * 0.14).toFixed(6)),
    estimated_size: size,
    hazard_score: Number(score.toFixed(1)),
    priority,
    near_shipping_lane: nearLane,
    near_coral_reef: nearReef,
    marine_habitat: habitat,
    bbox_x: Number((rand() * 0.7).toFixed(3)),
    bbox_y: Number((rand() * 0.7).toFixed(3)),
    bbox_w: Number((0.08 + rand() * 0.17).toFixed(3)),
    bbox_h: Number((0.08 + rand() * 0.17).toFixed(3)),
    created_at: created.toISOString(),
  };
}

export const MOCK_DETECTIONS: Detection[] = Object.keys(REGIONS).flatMap((region) =>
  Array.from({ length: 9 }, (_, i) => genDetection(i, region))
);

export const MOCK_SURVEYS: Survey[] = Object.keys(REGIONS).map((region, idx) => ({
  id: `survey-${region}`,
  name: `${region} Coastal Sonar Survey`,
  region,
  vessel: ["ICGS Veera", "RV Samudra Ratnakara", "INS Sagar", "ICGS Sujay"][idx % 4],
  status: "complete",
  coverage_km2: Number((22 + idx * 9.4).toFixed(1)),
  created_at: new Date(Date.now() - idx * 86400000 * 3).toISOString(),
  detections: MOCK_DETECTIONS.filter((d) => d.survey_id === `survey-${region}`),
}));

function buildTrend() {
  const trend = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    trend.push({
      date: d.toISOString().slice(0, 10),
      detections: Math.floor(rand() * 6),
    });
  }
  return trend;
}

export const MOCK_DASHBOARD: DashboardStats = {
  total_detections: MOCK_DETECTIONS.length,
  high_risk_objects: MOCK_DETECTIONS.filter((d) => d.priority === "high").length,
  survey_coverage_km2: MOCK_SURVEYS.reduce((a, s) => a + s.coverage_km2, 0),
  cleanup_priority_score: Number(
    (MOCK_DETECTIONS.reduce((a, d) => a + d.hazard_score, 0) / MOCK_DETECTIONS.length).toFixed(1)
  ),
  detections_by_type: MOCK_DETECTIONS.reduce((acc, d) => {
    acc[d.object_type] = (acc[d.object_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>),
  detections_by_priority: MOCK_DETECTIONS.reduce((acc, d) => {
    acc[d.priority] = (acc[d.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>),
  trend: buildTrend(),
};
