import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum as SAEnum, ForeignKey, JSON
from app.database import Base


class IncidentSeverity(str, enum.Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class IncidentStatus(str, enum.Enum):
    OPEN = "OPEN"
    ACKNOWLEDGED = "ACKNOWLEDGED"
    INVESTIGATING = "INVESTIGATING"
    RESOLVED = "RESOLVED"


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(String(20), unique=True, nullable=False, index=True)  # INC-001
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    incident_type = Column(String(100), nullable=False)
    severity = Column(SAEnum(IncidentSeverity), nullable=False, default=IncidentSeverity.INFO)
    ai_confidence = Column(Float, default=0.85)
    risk_score = Column(Float, default=0.0)
    description = Column(String(1000), nullable=True)
    recommended_action = Column(String(1000), nullable=True)

    assigned_officer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(SAEnum(IncidentStatus), nullable=False, default=IncidentStatus.OPEN)
    resolved_at = Column(DateTime, nullable=True)
    evidence_data = Column(JSON, default=dict)  # {"images": [], "sensor_readings": {}}

    def __repr__(self):
        return f"<Incident id={self.id} incident_id={self.incident_id} severity={self.severity}>"
