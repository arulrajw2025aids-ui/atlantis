import axios from "axios";
import { MOCK_DETECTIONS, MOCK_DASHBOARD, MOCK_SURVEYS } from "../utils/mockData";
import type { Detection, DashboardStats, Survey, RouteResult } from "../utils/types";

const client = axios.create({ baseURL: "/api", timeout: 8000 });

// The app works standalone against the FastAPI backend. If the backend is
// unreachable (e.g. viewing the frontend without docker compose), every
// call gracefully falls back to realistic mock data so the UI is always
// explorable.

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

export const api = {
  getDashboard: () =>
    safe(client.get<DashboardStats>("/dashboard").then((r) => r.data), MOCK_DASHBOARD),

  getDetections: (params?: { object_type?: string; priority?: string }) =>
    safe(
      client.get<Detection[]>("/detections", { params }).then((r) => r.data),
      MOCK_DETECTIONS
    ),

  getDetection: (id: string) =>
    safe(
      client.get<Detection>(`/detection/${id}`).then((r) => r.data),
      MOCK_DETECTIONS.find((d) => d.id === id) ?? MOCK_DETECTIONS[0]
    ),

  getSurveys: () =>
    safe(client.get<Survey[]>("/surveys").then((r) => r.data), MOCK_SURVEYS),

  uploadSurvey: (file: File, name: string, region: string) => {
    const form = new FormData();
    form.append("file", file);
    form.append("name", name);
    form.append("region", region);
    return client.post("/upload", form, { headers: { "Content-Type": "multipart/form-data" } })
      .then((r) => r.data);
  },

  analyzeSurvey: (surveyId: string, file: File, region: string) => {
    const form = new FormData();
    form.append("file", file);
    form.append("region", region);
    return client.post(`/analyze/${surveyId}`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data);
  },

  checkHealth: async (): Promise<boolean> => {
    try {
      const res = await client.get("/health", { timeout: 3000 });
      return res.data?.status === "ok";
    } catch {
      return false;
    }
  },

  planRoute: (detectionIds: string[]) =>
    safe(
      client.post<RouteResult>("/route", { detection_ids: detectionIds }).then((r) => r.data),
      simulateRoute(detectionIds)
    ),
};

function simulateRoute(ids: string[]): RouteResult {
  const points = MOCK_DETECTIONS.filter((d) => ids.includes(d.id));
  let dist = 0;
  const stops = points.map((p, i) => {
    const leg = i === 0 ? 0 : Math.random() * 4 + 1;
    dist += leg;
    return {
      detection_id: p.id,
      order: i + 1,
      latitude: p.latitude,
      longitude: p.longitude,
      object_type: p.object_type,
      leg_distance_km: Number(leg.toFixed(2)),
    };
  });
  return {
    id: "mock-route",
    total_distance_km: Number(dist.toFixed(2)),
    estimated_fuel_saved_l: Number((dist * 1.1 + 12).toFixed(1)),
    estimated_time_hr: Number((dist / 14).toFixed(2)),
    stops,
  };
}
