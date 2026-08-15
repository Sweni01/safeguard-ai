"""Workers router: CRUD + risk explanation.
Accepts both integer DB id and string worker_id (e.g. 'W-104').
"""
from typing import List, Optional, Union
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.models.worker import Worker
from app.models.ppe_event import PPEEvent
from app.models.fatigue_event import FatigueEvent
from app.models.behavior_event import BehaviorEvent
from app.models.incident import Incident
from app.schemas.worker import WorkerResponse, WorkerRiskExplanation
from app.agents.risk_fusion import RiskFusionAgent
from app.agents.recommendation import RecommendationAgent
from datetime import datetime, timedelta
import json

router = APIRouter(prefix="/workers", tags=["Workers"])
fusion_agent = RiskFusionAgent()
rec_agent    = RecommendationAgent()


def _parse_json_field(value, default=None):
    """Safely parse a DB field that may be a JSON string or already a Python object."""
    if value is None:
        return default if default is not None else {}
    if isinstance(value, (list, dict)):
        return value
    try:
        return json.loads(value)
    except Exception:
        return default if default is not None else {}


def _resolve_worker(worker_id_str: str, db: Session) -> Worker:
    """Resolve 'W-104' or '5' → Worker ORM object, or raise 404."""
    # Try numeric DB id first
    if worker_id_str.isdigit():
        worker = db.query(Worker).filter(Worker.id == int(worker_id_str)).first()
    else:
        # Try the worker_id field (e.g. 'W-104')
        worker = db.query(Worker).filter(Worker.worker_id == worker_id_str).first()
    if not worker:
        raise HTTPException(status_code=404, detail=f"Worker '{worker_id_str}' not found")
    return worker


@router.get("/", response_model=List[WorkerResponse])
def list_workers(
    status: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    risk_min: Optional[float] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Worker)
    if status:
        q = q.filter(Worker.status == status)
    if department:
        q = q.filter(Worker.department == department)
    if risk_min is not None:
        q = q.filter(Worker.current_risk_score >= risk_min)
    return q.order_by(Worker.current_risk_score.desc()).all()


@router.get("/{worker_id}", response_model=WorkerResponse)
def get_worker(worker_id: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    worker = _resolve_worker(worker_id, db)
    return worker


@router.get("/{worker_id}/risk-explanation")
def get_risk_explanation(
    worker_id: str,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    worker = _resolve_worker(worker_id, db)

    risk_record = fusion_agent.fuse_risk(db, worker.id)
    recs = rec_agent.get_worker_recommendations(db, worker.id, unacted_only=True)

    # Gather latest PPE event
    ppe_event = (
        db.query(PPEEvent)
        .filter(PPEEvent.worker_id == worker.id)
        .order_by(PPEEvent.timestamp.desc())
        .first()
    )

    # Gather latest fatigue event
    fatigue_event = (
        db.query(FatigueEvent)
        .filter(FatigueEvent.worker_id == worker.id)
        .order_by(FatigueEvent.timestamp.desc())
        .first()
    )

    # Gather recent behavior events (last 8h)
    since = datetime.utcnow() - timedelta(hours=8)
    behavior_events = (
        db.query(BehaviorEvent)
        .filter(BehaviorEvent.worker_id == worker.id, BehaviorEvent.timestamp >= since)
        .all()
    )

    # Gather recent incidents
    incidents = (
        db.query(Incident)
        .filter(Incident.worker_id == worker.id)
        .order_by(Incident.timestamp.desc())
        .limit(10)
        .all()
    )

    # Parse explanation JSON — may be str or already a dict/list
    explanation_data = {}
    if risk_record.explanation:
        try:
            if isinstance(risk_record.explanation, str):
                parsed = json.loads(risk_record.explanation)
            else:
                parsed = risk_record.explanation
            explanation_data = parsed if isinstance(parsed, dict) else {"summary": parsed}
        except Exception:
            pass

    return {
        "worker_id": worker.worker_id,
        "name": worker.name,
        "department": worker.department,
        "shift": worker.shift,
        "status": worker.status,
        "current_zone_id": worker.current_zone_id,
        "total_risk_score": risk_record.total_score,
        "risk_level": risk_record.risk_level,
        "ppe": {
            "helmet": ppe_event.helmet if ppe_event else True,
            "vest": ppe_event.vest if ppe_event else True,
            "gloves": ppe_event.gloves if ppe_event else True,
            "goggles": ppe_event.goggles if ppe_event else True,
            "shoes": ppe_event.shoes if ppe_event else True,
            "mask": ppe_event.mask if ppe_event else True,
            "compliance_percentage": ppe_event.compliance_percentage if ppe_event else 100.0,
            "violations": _parse_json_field(ppe_event.violations if ppe_event else None, default=[]),
        },
        "fatigue": {
            "score": fatigue_event.fatigue_score if fatigue_event else 0,
            "risk_level": fatigue_event.risk_level if fatigue_event else "LOW",
            "work_duration_minutes": fatigue_event.work_duration_minutes if fatigue_event else worker.total_work_minutes,
            "break_count": fatigue_event.break_count if fatigue_event else 0,
            "activity_level": fatigue_event.activity_level if fatigue_event else 0.5,
            "contributing_factors": _parse_json_field(fatigue_event.contributing_factors if fatigue_event else None, default=[]),
            "recommendation": fatigue_event.recommendation if fatigue_event else "",
        },
        "behavior": {
            "restricted_zone_events": sum(1 for b in behavior_events if b.event_type == "RESTRICTED_ZONE_ENTRY"),
            "unsafe_posture_events": sum(1 for b in behavior_events if b.event_type == "UNSAFE_POSTURE"),
            "near_miss_events": sum(1 for b in behavior_events if b.event_type == "NEAR_MISS"),
            "total_events": len(behavior_events),
        },
        "risk_breakdown": {
            "ppe_score": risk_record.ppe_score,
            "fatigue_score": risk_record.fatigue_score,
            "behavior_score": risk_record.behavior_score,
            "environmental_score": risk_record.environmental_score,
            "exposure_score": risk_record.exposure_score,
        },
        "explanation": explanation_data,
        "recommendations": [
            {
                "en": r.recommendation_en,
                "gu": r.recommendation_gu,
                "priority": r.priority,
                "risk_type": r.risk_type,
            }
            for r in recs[:5]
        ],
        "recent_incidents": [
            {
                "incident_id": inc.incident_id,
                "timestamp": inc.timestamp.isoformat(),
                "incident_type": inc.incident_type,
                "severity": inc.severity,
                "status": inc.status,
                "description": inc.description,
            }
            for inc in incidents
        ],
    }
