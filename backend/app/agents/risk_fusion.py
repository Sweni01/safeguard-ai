"""Agent 6 — RiskFusionAgent: fuses all agent outputs into a single RiskScore."""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.risk_score import RiskScore
from app.models.worker import Worker
from app.models.ppe_event import PPEEvent
from app.models.fatigue_event import FatigueEvent
from app.models.behavior_event import BehaviorEvent
from app.models.environmental_event import EnvironmentalEvent
from app.models.incident import Incident
from app.core.risk_engine import calculate_risk_score
from app.config import settings, get_risk_weights


class RiskFusionAgent:

    def _get_latest_ppe_compliance(self, db: Session, worker_id: int) -> float:
        event = (
            db.query(PPEEvent)
            .filter(PPEEvent.worker_id == worker_id)
            .order_by(PPEEvent.timestamp.desc())
            .first()
        )
        return event.compliance_percentage if event else 100.0

    def _get_latest_fatigue_score(self, db: Session, worker_id: int) -> float:
        event = (
            db.query(FatigueEvent)
            .filter(FatigueEvent.worker_id == worker_id)
            .order_by(FatigueEvent.timestamp.desc())
            .first()
        )
        return event.fatigue_score if event else 0.0

    def _get_behavior_score(self, db: Session, worker_id: int, hours: int = 8) -> float:
        from app.agents.unsafe_behavior import UnsafeBehaviorAgent
        return UnsafeBehaviorAgent().get_behavior_risk_score(db, worker_id, hours)

    def _get_environmental_score(self, db: Session, zone_id: int) -> float:
        if not zone_id:
            return 0.0
        from app.agents.hazard_detection import HazardDetectionAgent
        return HazardDetectionAgent().get_environmental_score(db, zone_id)

    def _get_recent_incidents(self, db: Session, worker_id: int, days: int = 30) -> int:
        cutoff = datetime.utcnow() - timedelta(days=days)
        return (
            db.query(Incident)
            .filter(
                Incident.worker_id == worker_id,
                Incident.timestamp >= cutoff,
            )
            .count()
        )

    def fuse_risk(self, db: Session, worker_id: int) -> RiskScore:
        worker = db.query(Worker).filter(Worker.id == worker_id).first()
        if not worker:
            raise ValueError(f"Worker {worker_id} not found")

        ppe_compliance    = self._get_latest_ppe_compliance(db, worker_id)
        fatigue_score     = self._get_latest_fatigue_score(db, worker_id)
        behavior_score    = self._get_behavior_score(db, worker_id)
        env_score         = self._get_environmental_score(db, worker.current_zone_id)
        incident_count    = self._get_recent_incidents(db, worker_id)
        exposure_minutes  = worker.total_work_minutes or 0

        result = calculate_risk_score(
            ppe_compliance=ppe_compliance,
            fatigue_score=fatigue_score,
            behavior_score=behavior_score,
            environmental_score=env_score,
            exposure_minutes=exposure_minutes,
            incident_history=incident_count,
            weights=get_risk_weights(),
        )

        # "WHY IS THIS WORKER AT RISK?" explanation
        explanation = {
            "summary": result["explanation"],
            "breakdown": result["breakdown"],
            "weights_used": result["weights_used"],
            "incident_penalty": result["incident_penalty"],
            "contributing_details": {
                "ppe_compliance_pct": ppe_compliance,
                "fatigue_score": fatigue_score,
                "behavior_score": behavior_score,
                "environmental_score": env_score,
                "exposure_minutes": exposure_minutes,
                "recent_incidents": incident_count,
            },
        }

        risk_record = RiskScore(
            worker_id=worker_id,
            timestamp=datetime.utcnow(),
            total_score=result["total_score"],
            risk_level=result["risk_level"],
            ppe_score=result["breakdown"]["ppe_risk"],
            fatigue_score=fatigue_score,
            behavior_score=behavior_score,
            environmental_score=env_score,
            exposure_score=result["breakdown"]["exposure_risk"],
            explanation=explanation,
        )
        db.add(risk_record)

        # Update worker's current risk and fatigue scores
        worker.current_risk_score = result["total_score"]
        worker.current_fatigue_score = fatigue_score
        db.commit()
        db.refresh(risk_record)
        return risk_record
