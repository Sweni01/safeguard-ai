"""Risk router: trigger risk recalculation."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.models.worker import Worker
from app.agents.risk_fusion import RiskFusionAgent

router = APIRouter(prefix="/risk", tags=["Risk"])
fusion_agent = RiskFusionAgent()


def _resolve_worker(worker_id_str: str, db: Session) -> Worker:
    if worker_id_str.isdigit():
        w = db.query(Worker).filter(Worker.id == int(worker_id_str)).first()
    else:
        w = db.query(Worker).filter(Worker.worker_id == worker_id_str).first()
    if not w:
        raise HTTPException(status_code=404, detail=f"Worker '{worker_id_str}' not found")
    return w


@router.post("/calculate/{worker_id}")
def calculate_risk(worker_id: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    worker = _resolve_worker(worker_id, db)
    risk = fusion_agent.fuse_risk(db, worker.id)
    import json
    explanation = risk.explanation
    if isinstance(explanation, str):
        try: explanation = json.loads(explanation)
        except Exception: explanation = {}
    return {
        "worker_id": worker.worker_id,
        "total_score": risk.total_score,
        "risk_level": risk.risk_level,
        "breakdown": explanation.get("breakdown", {}) if isinstance(explanation, dict) else {},
        "explanation": explanation.get("summary", []) if isinstance(explanation, dict) else [],
        "timestamp": risk.timestamp.isoformat(),
    }


@router.get("/scores")
def get_all_risk_scores(db: Session = Depends(get_db), _=Depends(get_current_user)):
    workers = db.query(Worker).all()
    return [
        {
            "worker_id": w.worker_id,
            "name": w.name,
            "department": w.department,
            "current_risk_score": w.current_risk_score,
            "current_fatigue_score": w.current_fatigue_score,
            "risk_level": _score_to_level(w.current_risk_score),
        }
        for w in workers
    ]


def _score_to_level(score: float) -> str:
    if score <= 24:  return "SAFE"
    if score <= 49:  return "LOW"
    if score <= 69:  return "MEDIUM"
    if score <= 84:  return "HIGH"
    return "CRITICAL"
