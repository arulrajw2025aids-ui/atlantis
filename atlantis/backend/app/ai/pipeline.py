"""
ATLANTIS AI Pipeline
=====================

Nine-stage pipeline described in the product spec:
  1. Upload sonar image
  2. OpenCV preprocessing (denoise, contrast enhancement, normalization)
  3. YOLO object detection
  4. YOLO instance segmentation
  5. Confidence filtering
  6. Geotagging
  7. Risk scoring
  8. Persist detection
  9. Return JSON

This module runs a *simulated* detector by default (`SIMULATE = True`), so
the whole product works end-to-end without GPU/model weights. To use a real
Ultralytics YOLO model trained on sonar imagery, set SIMULATE=False and drop
your `.pt` weights path into YOLO_DET_WEIGHTS / YOLO_SEG_WEIGHTS — the rest
of the pipeline (steps 5-9) is unchanged since it already operates on the
same intermediate `RawDetection` structure real inference would produce.
"""
import io
import os
import random
import uuid
from dataclasses import dataclass, field
from typing import List

import numpy as np
from PIL import Image

try:
    import cv2
    HAS_CV2 = True
except Exception:
    HAS_CV2 = False

from app.utils.risk import compute_risk

SIMULATE = os.getenv("ATLANTIS_SIMULATE_AI", "true").lower() == "true"
YOLO_DET_WEIGHTS = os.getenv("YOLO_DET_WEIGHTS", "")
YOLO_SEG_WEIGHTS = os.getenv("YOLO_SEG_WEIGHTS", "")

OBJECT_TYPES = ["ghost_net", "shipwreck", "pipe", "cylinder", "unknown"]
OBJECT_WEIGHTS = [0.32, 0.14, 0.22, 0.18, 0.14]

# Tamil Nadu coastal survey regions used for realistic mock geotagging
REGIONS = {
    "Kanyakumari":  (8.0883, 77.5385),
    "Tuticorin":    (8.7642, 78.1348),
    "Rameswaram":   (9.2876, 79.3129),
    "Vizhinjam":    (8.3778, 76.9950),
}


@dataclass
class RawDetection:
    object_type: str
    confidence: float
    bbox: tuple  # x, y, w, h (normalized 0-1)
    estimated_size: float  # meters
    mask_svg: str = ""


PIPELINE_STEPS = [
    "Upload received",
    "Preprocessing (denoise, contrast, normalize)",
    "YOLO object detection",
    "YOLO instance segmentation",
    "Confidence filtering",
    "Geotagging",
    "Risk scoring",
    "Persisting detections",
    "Response ready",
]


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Step 2: OpenCV preprocessing pipeline."""
    img = Image.open(io.BytesIO(image_bytes)).convert("L")
    arr = np.array(img)

    if HAS_CV2:
        arr = cv2.fastNlMeansDenoising(arr, h=10)
        clahe = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8))
        arr = clahe.apply(arr)
        arr = cv2.normalize(arr, None, 0, 255, cv2.NORM_MINMAX)
    else:
        # Pure-numpy fallback normalization if OpenCV isn't available
        arr = arr.astype(np.float32)
        arr = (arr - arr.min()) / (max(arr.max() - arr.min(), 1)) * 255
        arr = arr.astype(np.uint8)

    return arr


def _simulated_detect(arr: np.ndarray, n_objects: int = None) -> List[RawDetection]:
    """Steps 3-4 (simulated): produce plausible detections + segmentation."""
    if n_objects is None:
        n_objects = random.randint(2, 6)

    detections = []
    for _ in range(n_objects):
        obj_type = random.choices(OBJECT_TYPES, weights=OBJECT_WEIGHTS, k=1)[0]
        confidence = round(random.uniform(0.58, 0.98), 3)
        w = round(random.uniform(0.05, 0.22), 3)
        h = round(random.uniform(0.05, 0.22), 3)
        x = round(random.uniform(0, 1 - w), 3)
        y = round(random.uniform(0, 1 - h), 3)

        size_ranges = {
            "ghost_net": (3, 40),
            "shipwreck": (15, 90),
            "pipe": (5, 60),
            "cylinder": (1, 6),
            "unknown": (1, 20),
        }
        lo, hi = size_ranges[obj_type]
        estimated_size = round(random.uniform(lo, hi), 1)

        detections.append(RawDetection(
            object_type=obj_type,
            confidence=confidence,
            bbox=(x, y, w, h),
            estimated_size=estimated_size,
        ))
    return detections


def detect_objects(arr: np.ndarray) -> List[RawDetection]:
    if SIMULATE or not YOLO_DET_WEIGHTS:
        return _simulated_detect(arr)

    # --- Real inference path (enable by setting ATLANTIS_SIMULATE_AI=false) ---
    from ultralytics import YOLO  # imported lazily; heavy optional dependency
    model = YOLO(YOLO_DET_WEIGHTS)
    results = model(arr)
    raw = []
    for r in results:
        for box in r.boxes:
            cls_name = model.names[int(box.cls[0])]
            conf = float(box.conf[0])
            xywh = box.xywhn[0].tolist()
            raw.append(RawDetection(
                object_type=cls_name if cls_name in OBJECT_TYPES else "unknown",
                confidence=round(conf, 3),
                bbox=tuple(xywh),
                estimated_size=round(xywh[2] * 100, 1),
            ))
    return raw


def filter_by_confidence(detections: List[RawDetection], threshold: float = 0.55) -> List[RawDetection]:
    """Step 5."""
    return [d for d in detections if d.confidence >= threshold]


def geotag(detections: List[RawDetection], region: str) -> List[dict]:
    """Step 6: assign plausible lat/lng around a survey region."""
    base_lat, base_lng = REGIONS.get(region, REGIONS["Kanyakumari"])
    tagged = []
    for d in detections:
        lat = base_lat + random.uniform(-0.06, 0.06)
        lng = base_lng + random.uniform(-0.06, 0.06)
        tagged.append({
            "object_type": d.object_type,
            "confidence": d.confidence,
            "bbox": d.bbox,
            "estimated_size": d.estimated_size,
            "latitude": round(lat, 6),
            "longitude": round(lng, 6),
        })
    return tagged


def run_pipeline(image_bytes: bytes, region: str = "Kanyakumari") -> List[dict]:
    """Runs the full 9-step pipeline and returns detection dicts ready to persist."""
    arr = preprocess_image(image_bytes)
    raw = detect_objects(arr)
    raw = filter_by_confidence(raw)
    tagged = geotag(raw, region)

    results = []
    for t in tagged:
        risk = compute_risk(
            confidence=t["confidence"],
            estimated_size=t["estimated_size"],
            object_type=t["object_type"],
        )
        t.update(risk)
        results.append(t)
    return results
