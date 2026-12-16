from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class DetectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    survey_id: Optional[str] = None
    object_type: str
    confidence: float
    latitude: float
    longitude: float
    estimated_size: float
    hazard_score: float
    priority: str
    near_shipping_lane: bool
    near_coral_reef: bool
    marine_habitat: bool
    bbox_x: float
    bbox_y: float
    bbox_w: float
    bbox_h: float
    image_path: Optional[str] = None
    mask_path: Optional[str] = None
    created_at: datetime


class SurveyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    region: Optional[str] = None
    vessel: Optional[str] = None
    status: str
    coverage_km2: float
    created_at: datetime
    detections: List[DetectionOut] = []


class DashboardStats(BaseModel):
    total_detections: int
    high_risk_objects: int
    survey_coverage_km2: float
    cleanup_priority_score: float
    detections_by_type: dict
    detections_by_priority: dict
    trend: List[dict]


class RouteRequest(BaseModel):
    detection_ids: List[str]
    start_lat: Optional[float] = None
    start_lng: Optional[float] = None


class RouteStop(BaseModel):
    detection_id: str
    order: int
    latitude: float
    longitude: float
    object_type: str
    leg_distance_km: float


class RouteOut(BaseModel):
    id: str
    total_distance_km: float
    estimated_fuel_saved_l: float
    estimated_time_hr: float
    stops: List[RouteStop]


class AnalyzeResponse(BaseModel):
    survey: SurveyOut
    pipeline_steps: List[str]
