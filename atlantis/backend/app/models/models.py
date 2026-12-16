import uuid
import enum
from datetime import datetime

from sqlalchemy import (
    Column, String, Float, Integer, DateTime, ForeignKey, Enum, Text, Boolean
)
from sqlalchemy.orm import relationship

from app.database.session import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


class ObjectType(str, enum.Enum):
    ghost_net = "ghost_net"
    shipwreck = "shipwreck"
    pipe = "pipe"
    cylinder = "cylinder"
    unknown = "unknown"


class Priority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="analyst")
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Survey(Base):
    __tablename__ = "surveys"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    region = Column(String, nullable=True)
    vessel = Column(String, nullable=True)
    image_path = Column(String, nullable=True)
    status = Column(String, default="processing")  # processing | complete | failed
    coverage_km2 = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    detections = relationship("Detection", back_populates="survey", cascade="all, delete-orphan")


class Detection(Base):
    __tablename__ = "detections"

    id = Column(String, primary_key=True, default=gen_uuid)
    survey_id = Column(String, ForeignKey("surveys.id"), nullable=True)

    object_type = Column(Enum(ObjectType), nullable=False)
    confidence = Column(Float, nullable=False)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    estimated_size = Column(Float, nullable=False)  # meters
    hazard_score = Column(Float, nullable=False)     # 0-100
    priority = Column(Enum(Priority), nullable=False)

    near_shipping_lane = Column(Boolean, default=False)
    near_coral_reef = Column(Boolean, default=False)
    marine_habitat = Column(Boolean, default=False)

    bbox_x = Column(Float, default=0)
    bbox_y = Column(Float, default=0)
    bbox_w = Column(Float, default=0)
    bbox_h = Column(Float, default=0)

    image_path = Column(String, nullable=True)
    mask_path = Column(String, nullable=True)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    survey = relationship("Survey", back_populates="detections")


class Route(Base):
    __tablename__ = "routes"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, default="Cleanup Route")
    detection_ids = Column(Text, nullable=False)  # comma-separated ordered ids
    total_distance_km = Column(Float, default=0.0)
    estimated_fuel_saved_l = Column(Float, default=0.0)
    estimated_time_hr = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)


class Report(Base):
    __tablename__ = "reports"

    id = Column(String, primary_key=True, default=gen_uuid)
    title = Column(String, default="ATLANTIS Survey Report")
    format = Column(String, default="pdf")  # pdf | csv | json
    survey_id = Column(String, ForeignKey("surveys.id"), nullable=True)
    file_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
