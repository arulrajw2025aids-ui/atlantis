"""
Simulated cleanup route optimization.

Uses a nearest-neighbour heuristic over haversine distance — a lightweight
stand-in for a real VRP solver (e.g. OR-Tools), swappable later without
changing the API contract.
"""
import math
from typing import List, Dict


def haversine_km(lat1, lon1, lat2, lon2) -> float:
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def optimize_route(points: List[Dict], start_lat: float = None, start_lng: float = None) -> Dict:
    """
    points: [{id, latitude, longitude, object_type}, ...]
    Returns ordered stops + summary stats.
    """
    if not points:
        return {"stops": [], "total_distance_km": 0, "estimated_fuel_saved_l": 0, "estimated_time_hr": 0}

    remaining = points.copy()

    if start_lat is None or start_lng is None:
        current = remaining.pop(0)
        start_lat, start_lng = current["latitude"], current["longitude"]
    else:
        current = {"latitude": start_lat, "longitude": start_lng}

    ordered = []
    total_distance = 0.0
    order = 1

    cur_lat, cur_lng = start_lat, start_lng
    while remaining:
        nearest = min(
            remaining,
            key=lambda p: haversine_km(cur_lat, cur_lng, p["latitude"], p["longitude"])
        )
        leg = haversine_km(cur_lat, cur_lng, nearest["latitude"], nearest["longitude"])
        total_distance += leg
        ordered.append({
            "detection_id": nearest["id"],
            "order": order,
            "latitude": nearest["latitude"],
            "longitude": nearest["longitude"],
            "object_type": nearest["object_type"],
            "leg_distance_km": round(leg, 2),
        })
        cur_lat, cur_lng = nearest["latitude"], nearest["longitude"]
        remaining.remove(nearest)
        order += 1

    # Simulated vessel economics
    avg_speed_kmh = 14.0
    fuel_l_per_km_direct_search = 3.2   # unoptimized zig-zag baseline
    fuel_l_per_km_optimized = 2.1

    naive_distance_estimate = total_distance * 1.55  # unoptimized search pattern baseline
    fuel_saved = round(
        naive_distance_estimate * fuel_l_per_km_direct_search
        - total_distance * fuel_l_per_km_optimized,
        1,
    )

    return {
        "stops": ordered,
        "total_distance_km": round(total_distance, 2),
        "estimated_fuel_saved_l": max(fuel_saved, 0),
        "estimated_time_hr": round(total_distance / avg_speed_kmh, 2),
    }
