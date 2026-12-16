"""Step 7 of the AI pipeline: composite hazard/risk scoring."""
import random

SHIPPING_LANE_PROXIMITY_WEIGHT = 22
CORAL_REEF_PROXIMITY_WEIGHT = 20
MARINE_HABITAT_WEIGHT = 18
SIZE_WEIGHT = 20
CONFIDENCE_WEIGHT = 20

OBJECT_BASE_RISK = {
    "ghost_net": 0.8,   # entangles marine life, high base hazard
    "shipwreck": 0.55,
    "pipe": 0.5,
    "cylinder": 0.65,   # could be hazardous material container
    "unknown": 0.6,
}


def compute_risk(confidence: float, estimated_size: float, object_type: str) -> dict:
    near_shipping_lane = random.random() < 0.32
    near_coral_reef = random.random() < 0.28
    marine_habitat = random.random() < 0.35

    size_factor = min(estimated_size / 90.0, 1.0)
    base = OBJECT_BASE_RISK.get(object_type, 0.5)

    score = (
        confidence * CONFIDENCE_WEIGHT
        + size_factor * SIZE_WEIGHT
        + (SHIPPING_LANE_PROXIMITY_WEIGHT if near_shipping_lane else 0)
        + (CORAL_REEF_PROXIMITY_WEIGHT if near_coral_reef else 0)
        + (MARINE_HABITAT_WEIGHT if marine_habitat else 0)
    ) * (base + 0.35)

    score = round(min(max(score, 0), 100), 1)

    if score >= 60:
        priority = "high"
    elif score >= 34:
        priority = "medium"
    else:
        priority = "low"

    return {
        "hazard_score": score,
        "priority": priority,
        "near_shipping_lane": near_shipping_lane,
        "near_coral_reef": near_coral_reef,
        "marine_habitat": marine_habitat,
    }
