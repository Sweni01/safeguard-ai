from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class IncidentCreate(BaseModel):
    worker_id: Optional[int] = None
    zone_id: Optional[int] = None
    incident_type: str
    severity: str
    description: Optional[str] = None
    recommended_action: Optional[str] = None
    ai_confidence: float = 0.85
    risk_score: float = 0.0
    evidence_data: Dict[str, Any] = {}


class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    assigned_officer_id: Optional[int] = None
    recommended_action: Optional[str] = None


class IncidentResponse(BaseModel):
    id: int
    incident_id: str
    worker_id: Optional[int] = None
    zone_id: Optional[int] = None
    timestamp: datetime
    incident_type: str
    severity: str
    ai_confidence: float
    risk_score: float
    description: Optional[str] = None
    recommended_action: Optional[str] = None
    assigned_officer_id: Optional[int] = None
    status: str
    resolved_at: Optional[datetime] = None
    evidence_data: Dict[str, Any] = {}

    model_config = {"from_attributes": True}


class IncidentListResponse(BaseModel):
    total: int
    items: List[IncidentResponse]
