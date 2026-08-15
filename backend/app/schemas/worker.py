from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class WorkerBase(BaseModel):
    name: str
    department: str
    shift: str
    status: str = "ACTIVE"


class WorkerCreate(WorkerBase):
    pass


class WorkerUpdate(BaseModel):
    department: Optional[str] = None
    shift: Optional[str] = None
    status: Optional[str] = None
    current_zone_id: Optional[int] = None


class WorkerResponse(BaseModel):
    id: int
    worker_id: str
    name: str
    department: str
    shift: str
    status: str
    current_zone_id: Optional[int] = None
    current_risk_score: float
    current_fatigue_score: float
    shift_start: Optional[datetime] = None
    total_work_minutes: int
    created_at: datetime

    model_config = {"from_attributes": True}


class WorkerRiskExplanation(BaseModel):
    worker_id: str
    name: str
    total_score: float
    risk_level: str
    ppe_score: float
    fatigue_score: float
    behavior_score: float
    environmental_score: float
    exposure_score: float
    explanation: dict
    recommendations: List[str] = []


class PPEEventResponse(BaseModel):
    id: int
    worker_id: int
    timestamp: datetime
    helmet: bool
    vest: bool
    gloves: bool
    goggles: bool
    shoes: bool
    mask: bool
    compliance_percentage: float
    violations: List[str]
    confidence: float

    model_config = {"from_attributes": True}


class FatigueEventResponse(BaseModel):
    id: int
    worker_id: int
    timestamp: datetime
    fatigue_score: float
    risk_level: str
    work_duration_minutes: int
    break_count: int
    activity_level: float
    contributing_factors: List[str]
    recommendation: Optional[str] = None

    model_config = {"from_attributes": True}
