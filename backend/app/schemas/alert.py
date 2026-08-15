from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AlertCreate(BaseModel):
    worker_id: Optional[int] = None
    zone_id: Optional[int] = None
    alert_type: str
    severity: str
    message: str
    message_gujarati: Optional[str] = None


class AlertAcknowledge(BaseModel):
    acknowledged_by: int


class AlertResponse(BaseModel):
    id: int
    alert_id: str
    worker_id: Optional[int] = None
    zone_id: Optional[int] = None
    timestamp: datetime
    alert_type: str
    severity: str
    message: str
    message_gujarati: Optional[str] = None
    is_acknowledged: bool
    acknowledged_by: Optional[int] = None
    acknowledged_at: Optional[datetime] = None
    escalated_to: Optional[str] = None

    model_config = {"from_attributes": True}
