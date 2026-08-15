"""Zones router: list zones and map data."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.models.zone import Zone
from app.models.worker import Worker
from app.models.incident import Incident, IncidentStatus
from app.models.environmental_event import EnvironmentalEvent

router = APIRouter(prefix="/zones", tags=["Zones"])


class ZoneResponse(BaseModel):
    id: int
    name: str
    zone_type: str
    risk_level: float
    is_active: bool
    coordinates: Optional[Dict[str, Any]] = None
    worker_count: int = 0

    model_config = {"from_attributes": True}


@router.get("/", response_model=List[ZoneResponse])
def list_zones(db: Session = Depends(get_db), _=Depends(get_current_user)):
    zones = db.query(Zone).filter(Zone.is_active == True).all()  # noqa: E712
    result = []
    for zone in zones:
        worker_count = db.query(Worker).filter(Worker.current_zone_id == zone.id).count()
        result.append(ZoneResponse(
            id=zone.id,
            name=zone.name,
            zone_type=zone.zone_type.value,
            risk_level=zone.risk_level,
            is_active=zone.is_active,
            coordinates=zone.coordinates,
            worker_count=worker_count,
        ))
    return result


@router.get("/{zone_id}/map-data")
def zone_map_data(zone_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    zone = db.query(Zone).filter(Zone.id == zone_id).first()
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")

    workers = db.query(Worker).filter(Worker.current_zone_id == zone_id).all()
    active_incidents = db.query(Incident).filter(
        Incident.zone_id == zone_id,
        Incident.status != IncidentStatus.RESOLVED,
    ).count()

    # Latest environmental reading
    latest_env = (
        db.query(EnvironmentalEvent)
        .filter(EnvironmentalEvent.zone_id == zone_id)
        .order_by(EnvironmentalEvent.timestamp.desc())
        .first()
    )

    return {
        "zone_id": zone.id,
        "name": zone.name,
        "zone_type": zone.zone_type.value,
        "risk_level": zone.risk_level,
        "coordinates": zone.coordinates,
        "worker_count": len(workers),
        "workers": [
            {
                "id": w.id,
                "worker_id": w.worker_id,
                "name": w.name,
                "risk_score": w.current_risk_score,
                "status": w.status.value,
            }
            for w in workers
        ],
        "active_incidents": active_incidents,
        "latest_environment": {
            "temperature": latest_env.temperature,
            "humidity": latest_env.humidity,
            "gas_level": latest_env.gas_level,
            "smoke_detected": latest_env.smoke_detected,
            "fire_detected": latest_env.fire_detected,
            "air_quality_index": latest_env.air_quality_index,
            "risk_level": latest_env.risk_level,
        } if latest_env else None,
    }
