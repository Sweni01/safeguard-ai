from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from app.database import Base


class BehaviorEvent(Base):
    __tablename__ = "behavior_events"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    event_type = Column(String(100), nullable=False)   # e.g. RESTRICTED_ZONE_ENTRY
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    severity = Column(String(20), default="WARNING")   # INFO/WARNING/HIGH/CRITICAL
    confidence = Column(Float, default=0.90)
    description = Column(String(500), nullable=True)
    recommended_action = Column(String(500), nullable=True)

    def __repr__(self):
        return f"<BehaviorEvent id={self.id} worker_id={self.worker_id} type={self.event_type}>"
