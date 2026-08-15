"""
Weighted risk fusion engine.
All input scores are 0-100 (where higher = worse / more risky).
PPE compliance is inverted before scoring (100% compliance → 0 risk).
"""
from app.config import settings


# ---------------------------------------------------------------------------
# Risk level labels
# ---------------------------------------------------------------------------

def score_to_level(score: float) -> str:
    if score <= settings.RISK_SAFE_MAX:
        return "SAFE"
    elif score <= settings.RISK_LOW_MAX:
        return "LOW"
    elif score <= settings.RISK_MEDIUM_MAX:
        return "MEDIUM"
    elif score <= settings.RISK_HIGH_MAX:
        return "HIGH"
    return "CRITICAL"


# ---------------------------------------------------------------------------
# Core calculation
# ---------------------------------------------------------------------------

def calculate_risk_score(
    ppe_compliance: float,        # 0-100, higher = better
    fatigue_score: float,         # 0-100, higher = more fatigued
    behavior_score: float,        # 0-100, higher = more unsafe behavior
    environmental_score: float,   # 0-100, higher = more environmental hazard
    exposure_minutes: int,        # minutes on shift
    incident_history: int = 0,    # recent incident count
    weights: dict = None,
) -> dict:
    """
    Returns a dict with:
      total_score, risk_level, breakdown, explanation
    """
    if weights is None:
        weights = {
            "ppe": settings.PPE_WEIGHT,
            "fatigue": settings.FATIGUE_WEIGHT,
            "behavior": settings.BEHAVIOR_WEIGHT,
            "environmental": settings.ENVIRONMENTAL_WEIGHT,
            "exposure": settings.EXPOSURE_WEIGHT,
        }

    # PPE risk = inverse of compliance (100% compliance → 0 risk)
    ppe_risk = max(0.0, 100.0 - ppe_compliance)

    # Exposure risk from hours on shift
    #  0–4 h  → 0-20,   4–8 h  → 20-60,   8–12 h → 60-90,   >12 h → 90-100
    exposure_hours = exposure_minutes / 60.0
    if exposure_hours <= 4:
        exposure_risk = (exposure_hours / 4.0) * 20.0
    elif exposure_hours <= 8:
        exposure_risk = 20.0 + ((exposure_hours - 4.0) / 4.0) * 40.0
    elif exposure_hours <= 12:
        exposure_risk = 60.0 + ((exposure_hours - 8.0) / 4.0) * 30.0
    else:
        exposure_risk = min(100.0, 90.0 + (exposure_hours - 12.0) * 2.5)

    # Incident history penalty (each incident adds 5 points, capped at 20)
    incident_penalty = min(20.0, incident_history * 5.0)

    # Weighted total
    total = (
        ppe_risk          * weights.get("ppe", 0.25) +
        fatigue_score     * weights.get("fatigue", 0.20) +
        behavior_score    * weights.get("behavior", 0.20) +
        environmental_score * weights.get("environmental", 0.25) +
        exposure_risk     * weights.get("exposure", 0.10)
    )
    total = min(100.0, total + incident_penalty * 0.1)
    total = round(total, 2)

    risk_level = score_to_level(total)

    # Build human-readable explanation
    factors = []
    if ppe_risk >= 30:
        factors.append(f"PPE non-compliance detected ({ppe_risk:.0f}% risk from missing equipment)")
    if fatigue_score >= 50:
        factors.append(f"Elevated fatigue score ({fatigue_score:.0f}/100)")
    if behavior_score >= 40:
        factors.append(f"Unsafe behavior recorded ({behavior_score:.0f}/100)")
    if environmental_score >= 40:
        factors.append(f"Environmental hazard in zone ({environmental_score:.0f}/100)")
    if exposure_risk >= 50:
        factors.append(f"Extended shift exposure ({exposure_hours:.1f} hours on shift)")
    if incident_history > 0:
        factors.append(f"{incident_history} recent incident(s) on record")
    if not factors:
        factors.append("All safety parameters within acceptable range")

    return {
        "total_score": total,
        "risk_level": risk_level,
        "breakdown": {
            "ppe_risk": round(ppe_risk, 2),
            "fatigue_score": round(fatigue_score, 2),
            "behavior_score": round(behavior_score, 2),
            "environmental_score": round(environmental_score, 2),
            "exposure_risk": round(exposure_risk, 2),
        },
        "weights_used": weights,
        "explanation": factors,
        "incident_penalty": round(incident_penalty, 2),
    }


# ---------------------------------------------------------------------------
# Convenience
# ---------------------------------------------------------------------------

def get_risk_color(risk_level: str) -> str:
    return {
        "SAFE": "#22c55e",
        "LOW": "#84cc16",
        "MEDIUM": "#f59e0b",
        "HIGH": "#ef4444",
        "CRITICAL": "#7c3aed",
    }.get(risk_level, "#6b7280")
