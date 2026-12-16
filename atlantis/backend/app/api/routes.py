from datetime import datetime, timedelta
from collections import defaultdict

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.models import Survey, Detection, Route
from app.schemas.schemas import (
    SurveyOut, DetectionOut, DashboardStats, RouteRequest, RouteOut, AnalyzeResponse
)
from app.ai.pipeline import run_pipeline, PIPELINE_STEPS
from app.services.routing import optimize_route
from app.reports.generator import detections_to_csv, detections_to_json, generate_pdf_report

router = APIRouter()


@router.get("/health")
def api_health():
    return {"status": "ok"}



@router.post("/upload", response_model=SurveyOut)
async def upload_survey(
    file: UploadFile = File(...),
    name: str = Form("Untitled Survey"),
    region: str = Form("Kanyakumari"),
    db: Session = Depends(get_db),
):
    survey = Survey(name=name, region=region, status="processing")
    db.add(survey)
    db.commit()
    db.refresh(survey)
    return survey


@router.post("/analyze/{survey_id}", response_model=AnalyzeResponse)
async def analyze_survey(
    survey_id: str,
    file: UploadFile = File(...),
    region: str = Form("Kanyakumari"),
    db: Session = Depends(get_db),
):
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(404, "Survey not found")

    image_bytes = await file.read()
    results = run_pipeline(image_bytes, region=region)

    for r in results:
        det = Detection(
            survey_id=survey.id,
            object_type=r["object_type"],
            confidence=r["confidence"],
            latitude=r["latitude"],
            longitude=r["longitude"],
            estimated_size=r["estimated_size"],
            hazard_score=r["hazard_score"],
            priority=r["priority"],
            near_shipping_lane=r["near_shipping_lane"],
            near_coral_reef=r["near_coral_reef"],
            marine_habitat=r["marine_habitat"],
            bbox_x=r["bbox"][0], bbox_y=r["bbox"][1],
            bbox_w=r["bbox"][2], bbox_h=r["bbox"][3],
        )
        db.add(det)

    survey.status = "complete"
    survey.coverage_km2 = round(survey.coverage_km2 + len(results) * 1.8, 1)
    db.commit()
    db.refresh(survey)

    return AnalyzeResponse(survey=survey, pipeline_steps=PIPELINE_STEPS)


@router.get("/detections", response_model=list[DetectionOut])
def list_detections(
    object_type: str | None = None,
    priority: str | None = None,
    db: Session = Depends(get_db),
):
    q = db.query(Detection)
    if object_type:
        q = q.filter(Detection.object_type == object_type)
    if priority:
        q = q.filter(Detection.priority == priority)
    return q.order_by(Detection.created_at.desc()).all()


@router.get("/detection/{detection_id}", response_model=DetectionOut)
def get_detection(detection_id: str, db: Session = Depends(get_db)):
    det = db.query(Detection).filter(Detection.id == detection_id).first()
    if not det:
        raise HTTPException(404, "Detection not found")
    return det


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    total = db.query(Detection).count()
    high_risk = db.query(Detection).filter(Detection.priority == "high").count()
    coverage = db.query(func.sum(Survey.coverage_km2)).scalar() or 0
    avg_hazard = db.query(func.avg(Detection.hazard_score)).scalar() or 0

    by_type = defaultdict(int)
    for row in db.query(Detection.object_type, func.count(Detection.id)).group_by(Detection.object_type):
        key = row[0].value if hasattr(row[0], "value") else row[0]
        by_type[key] = row[1]

    by_priority = defaultdict(int)
    for row in db.query(Detection.priority, func.count(Detection.id)).group_by(Detection.priority):
        key = row[0].value if hasattr(row[0], "value") else row[0]
        by_priority[key] = row[1]

    trend = []
    today = datetime.utcnow().date()
    for i in range(13, -1, -1):
        day = today - timedelta(days=i)
        count = db.query(Detection).filter(
            func.date(Detection.created_at) == day
        ).count()
        trend.append({"date": day.isoformat(), "detections": count})

    return DashboardStats(
        total_detections=total,
        high_risk_objects=high_risk,
        survey_coverage_km2=round(coverage, 1),
        cleanup_priority_score=round(avg_hazard, 1),
        detections_by_type=dict(by_type),
        detections_by_priority=dict(by_priority),
        trend=trend,
    )


@router.post("/route", response_model=RouteOut)
def plan_route(payload: RouteRequest, db: Session = Depends(get_db)):
    dets = db.query(Detection).filter(Detection.id.in_(payload.detection_ids)).all()
    if not dets:
        raise HTTPException(400, "No valid detections supplied")

    points = [{
        "id": d.id, "latitude": d.latitude, "longitude": d.longitude,
        "object_type": d.object_type.value if hasattr(d.object_type, "value") else d.object_type,
    } for d in dets]

    result = optimize_route(points, payload.start_lat, payload.start_lng)

    route = Route(
        detection_ids=",".join(payload.detection_ids),
        total_distance_km=result["total_distance_km"],
        estimated_fuel_saved_l=result["estimated_fuel_saved_l"],
        estimated_time_hr=result["estimated_time_hr"],
    )
    db.add(route)
    db.commit()
    db.refresh(route)

    return RouteOut(
        id=route.id,
        total_distance_km=route.total_distance_km,
        estimated_fuel_saved_l=route.estimated_fuel_saved_l,
        estimated_time_hr=route.estimated_time_hr,
        stops=result["stops"],
    )


@router.get("/reports/csv")
def report_csv(db: Session = Depends(get_db)):
    dets = db.query(Detection).order_by(Detection.created_at.desc()).all()
    csv_data = detections_to_csv(dets)
    return Response(
        content=csv_data, media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=atlantis_detections.csv"},
    )


@router.get("/reports/json")
def report_json(db: Session = Depends(get_db)):
    dets = db.query(Detection).order_by(Detection.created_at.desc()).all()
    json_data = detections_to_json(dets)
    return Response(
        content=json_data, media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=atlantis_detections.json"},
    )


@router.get("/reports/pdf/{survey_id}")
def report_pdf(survey_id: str, db: Session = Depends(get_db)):
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(404, "Survey not found")
    dets = db.query(Detection).filter(Detection.survey_id == survey_id).all()
    pdf_bytes = generate_pdf_report(survey.name, dets)
    return Response(
        content=pdf_bytes, media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=atlantis_report_{survey_id[:8]}.pdf"},
    )


@router.get("/surveys", response_model=list[SurveyOut])
def list_surveys(db: Session = Depends(get_db)):
    return db.query(Survey).order_by(Survey.created_at.desc()).all()
