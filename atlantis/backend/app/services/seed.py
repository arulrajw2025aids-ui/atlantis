"""Seeds the database with realistic demo detections along the Tamil Nadu coast."""
import random
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.models import Survey, Detection
from app.ai.pipeline import REGIONS, OBJECT_TYPES, OBJECT_WEIGHTS
from app.utils.risk import compute_risk


def seed_if_empty(db: Session):
    existing = db.query(Survey).count()
    if existing > 0:
        return

    for region, (base_lat, base_lng) in REGIONS.items():
        survey = Survey(
            name=f"{region} Coastal Sonar Survey",
            region=region,
            vessel=random.choice(["INS Sagar", "ICGS Veera", "RV Samudra Ratnakara"]),
            status="complete",
            coverage_km2=round(random.uniform(18, 64), 1),
            created_at=datetime.utcnow() - timedelta(days=random.randint(0, 21)),
        )
        db.add(survey)
        db.flush()

        n = random.randint(6, 11)
        for _ in range(n):
            obj_type = random.choices(OBJECT_TYPES, weights=OBJECT_WEIGHTS, k=1)[0]
            confidence = round(random.uniform(0.6, 0.98), 3)
            size_ranges = {
                "ghost_net": (3, 40), "shipwreck": (15, 90),
                "pipe": (5, 60), "cylinder": (1, 6), "unknown": (1, 20),
            }
            lo, hi = size_ranges[obj_type]
            size = round(random.uniform(lo, hi), 1)
            risk = compute_risk(confidence, size, obj_type)

            det = Detection(
                survey_id=survey.id,
                object_type=obj_type,
                confidence=confidence,
                latitude=round(base_lat + random.uniform(-0.07, 0.07), 6),
                longitude=round(base_lng + random.uniform(-0.07, 0.07), 6),
                estimated_size=size,
                bbox_x=round(random.uniform(0, 0.7), 3),
                bbox_y=round(random.uniform(0, 0.7), 3),
                bbox_w=round(random.uniform(0.08, 0.25), 3),
                bbox_h=round(random.uniform(0.08, 0.25), 3),
                created_at=survey.created_at + timedelta(minutes=random.randint(1, 500)),
                **risk,
            )
            db.add(det)

    db.commit()
