"""Agent 4 — UnsafeBehaviorAgent: detects and scores unsafe worker behaviors."""
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.behavior_event import BehaviorEvent
from app.models.zone import Zone, ZoneType

BEHAVIOR_SEVERITY = {
    "NORMAL_WALKING":            ("INFO",     0),
    "RUNNING":                   ("WARNING",  20),
    "RESTRICTED_ZONE_ENTRY":     ("HIGH",     60),
    "UNAUTHORIZED_EQUIPMENT":    ("WARNING",  30),
    "NEAR_MISS":                 ("HIGH",     70),
    "FALL_DETECTED":             ("CRITICAL", 90),
    "MISSING_LOCKOUT_TAGOUT":    ("HIGH",     65),
    "UNSAFE_LIFTING":            ("WARNING",  35),
    "BYPASSING_SAFETY_BARRIER":  ("HIGH",     75),
}

BEHAVIOR_ACTIONS = {
    "RUNNING":                   "Instruct worker to walk in production areas.",
    "RESTRICTED_ZONE_ENTRY":     "Escort worker out immediately. Investigate authorization.",
    "UNAUTHORIZED_EQUIPMENT":    "Confiscate equipment and retrain worker on approved tools.",
    "NEAR_MISS":                 "Document incident. Conduct toolbox safety meeting.",
    "FALL_DETECTED":             "Dispatch first aid. Investigate site hazard.",
    "MISSING_LOCKOUT_TAGOUT":    "Stop work immediately. Re-apply LOTO procedure.",
    "UNSAFE_LIFTING":            "Provide ergonomic training and assign mechanical aid.",
    "BYPASSING_SAFETY_BARRIER":  "Re-erect barrier. Issue formal warning to worker.",
}


class UnsafeBehaviorAgent:

    def detect_behavior(
        self,
        db: Session,
        worker_id: int,
        zone_id: int,
        action_type: str,
        confidence: float = 0.90,
        description: str = None,
    ) -> BehaviorEvent:
        severity, _ = BEHAVIOR_SEVERITY.get(action_type, ("INFO", 0))
        recommended_action = BEHAVIOR_ACTIONS.get(action_type, "Monitor worker.")
        if description is None:
            description = f"CV detected: {action_type.replace('_', ' ').lower()}"

        # Escalate severity for hazardous zones
        zone = db.query(Zone).filter(Zone.id == zone_id).first()
        if zone and zone.zone_type == ZoneType.HAZARDOUS and severity == "WARNING":
            severity = "HIGH"

        event = BehaviorEvent(
            worker_id=worker_id,
            timestamp=datetime.utcnow(),
            event_type=action_type,
            zone_id=zone_id,
            severity=severity,
            confidence=confidence,
            description=description,
            recommended_action=recommended_action,
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    def get_behavior_risk_score(self, db: Session, worker_id: int, lookback_hours: int = 8) -> float:
        """Aggregate behavior risk score over recent shift window."""
        from datetime import timedelta
        cutoff = datetime.utcnow() - timedelta(hours=lookback_hours)
        events = (
            db.query(BehaviorEvent)
            .filter(
                BehaviorEvent.worker_id == worker_id,
                BehaviorEvent.timestamp >= cutoff,
            )
            .all()
        )
        if not events:
            return 0.0

        severity_scores = {"INFO": 5, "WARNING": 20, "HIGH": 55, "CRITICAL": 90}
        scores = [severity_scores.get(e.severity, 5) for e in events]
        # Use max + average blend for a stable score
        return round(min(100.0, (max(scores) * 0.6 + sum(scores) / len(scores) * 0.4)), 2)

    def check_zone_boundary(self, db: Session, worker_id: int, zone_id: int) -> bool:
        """Returns True if worker is in a restricted zone they should not be in."""
        zone = db.query(Zone).filter(Zone.id == zone_id).first()
        if zone and zone.zone_type in (ZoneType.RESTRICTED, ZoneType.HAZARDOUS):
            return True
        return False
