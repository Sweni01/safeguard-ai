"""
Computer Vision pipeline — simulation mode.
In production this would interface with real RTSP camera streams and
run actual object-detection / pose-estimation models.
Here we generate realistic synthetic CV analysis results.
"""
import random
from datetime import datetime


PPE_ITEMS = ["helmet", "vest", "gloves", "goggles", "shoes", "mask"]

# Typical missing rates per item in an industrial environment
_BASE_MISSING_RATES = {
    "helmet": 0.08,
    "vest": 0.06,
    "gloves": 0.12,
    "goggles": 0.15,
    "shoes": 0.04,
    "mask": 0.10,
}


def analyze_frame(worker_id: int, missing_rate_multiplier: float = 1.0) -> dict:
    """
    Simulate a single CV frame analysis for a worker.
    Returns a dict compatible with PPEComplianceAgent.analyze_ppe().
    """
    ppe_data = {}
    for item in PPE_ITEMS:
        base_rate = _BASE_MISSING_RATES[item] * missing_rate_multiplier
        ppe_data[item] = random.random() > base_rate  # True = worn

    violations = [k for k, v in ppe_data.items() if not v]
    compliance_pct = (len(PPE_ITEMS) - len(violations)) / len(PPE_ITEMS) * 100

    return {
        "worker_id": worker_id,
        "timestamp": datetime.utcnow().isoformat(),
        "ppe_data": ppe_data,
        "compliance_percentage": round(compliance_pct, 1),
        "violations": violations,
        "confidence": round(random.uniform(0.88, 0.99), 3),
        "frame_id": f"SIM-{random.randint(10000, 99999)}",
    }


def analyze_behavior(worker_id: int, zone_id: int) -> dict:
    """
    Simulate behavior analysis for a worker in a zone.
    """
    behaviors = [
        ("NORMAL_WALKING", "INFO", 0.70),
        ("RUNNING", "WARNING", 0.10),
        ("RESTRICTED_ZONE_ENTRY", "HIGH", 0.08),
        ("NEAR_MISS", "HIGH", 0.06),
        ("FALL_DETECTED", "CRITICAL", 0.03),
        ("UNAUTHORIZED_EQUIPMENT", "WARNING", 0.03),
    ]
    rand = random.random()
    cumulative = 0.0
    detected = behaviors[0]
    for b in behaviors:
        cumulative += b[2]
        if rand <= cumulative:
            detected = b
            break

    return {
        "worker_id": worker_id,
        "zone_id": zone_id,
        "event_type": detected[0],
        "severity": detected[1],
        "confidence": round(random.uniform(0.80, 0.97), 3),
        "description": f"CV detected: {detected[0].replace('_', ' ').lower()}",
        "timestamp": datetime.utcnow().isoformat(),
    }
