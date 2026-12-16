export type ObjectType = "ghost_net" | "shipwreck" | "pipe" | "cylinder" | "unknown";
export type Priority = "low" | "medium" | "high";

export interface Detection {
  id: string;
  survey_id?: string;
  object_type: ObjectType;
  confidence: number;
  latitude: number;
  longitude: number;
  estimated_size: number;
  hazard_score: number;
  priority: Priority;
  near_shipping_lane: boolean;
  near_coral_reef: boolean;
  marine_habitat: boolean;
  bbox_x: number;
  bbox_y: number;
  bbox_w: number;
  bbox_h: number;
  image_path?: string;
  mask_path?: string;
  created_at: string;
}

export interface Survey {
  id: string;
  name: string;
  region?: string;
  vessel?: string;
  status: string;
  coverage_km2: number;
  created_at: string;
  detections: Detection[];
}

export interface DashboardStats {
  total_detections: number;
  high_risk_objects: number;
  survey_coverage_km2: number;
  cleanup_priority_score: number;
  detections_by_type: Record<string, number>;
  detections_by_priority: Record<string, number>;
  trend: { date: string; detections: number }[];
}

export interface RouteStop {
  detection_id: string;
  order: number;
  latitude: number;
  longitude: number;
  object_type: string;
  leg_distance_km: number;
}

export interface RouteResult {
  id: string;
  total_distance_km: number;
  estimated_fuel_saved_l: number;
  estimated_time_hr: number;
  stops: RouteStop[];
}
