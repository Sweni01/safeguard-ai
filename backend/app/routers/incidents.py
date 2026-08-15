"""Incidents router: CRUD + workflow (acknowledge / resolve)."""
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.models.incident import Incident, IncidentStatus
from app.schemas.incident import IncidentResponse, IncidentListResponse, IncidentCreate

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("/", response_model=IncidentListResponse)
def list_incidents(
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    worker_id: Optional[int] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Incident)
    if severity:
        q = q.filter(Incident.severity == severity)
    if status:
        q = q.filter(Incident.status == status)
    if worker_id:
        q = q.filter(Incident.worker_id == worker_id)
    total = q.count()
    items = q.order_by(Incident.timestamp.desc()).offset(offset).limit(limit).all()
    return IncidentListResponse(total=total, items=items)


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident(incident_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    return inc


@router.post("/", response_model=IncidentResponse, status_code=201)
def create_incident(
    payload: IncidentCreate,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    import uuid
    inc = Incident(
        incident_id=f"INC-{uuid.uuid4().hex[:8].upper()}",
        **payload.model_dump(),
    )
    db.add(inc)
    db.commit()
    db.refresh(inc)
    return inc


@router.post("/{incident_id}/acknowledge", response_model=IncidentResponse)
def acknowledge_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    if inc.status == IncidentStatus.RESOLVED:
        raise HTTPException(status_code=400, detail="Incident already resolved")
    inc.status = IncidentStatus.ACKNOWLEDGED
    inc.assigned_officer_id = current_user.id
    db.commit()
    db.refresh(inc)
    return inc


@router.post("/{incident_id}/resolve", response_model=IncidentResponse)
def resolve_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")
    inc.status = IncidentStatus.RESOLVED
    inc.resolved_at = datetime.utcnow()
    db.commit()
    db.refresh(inc)
    return inc
