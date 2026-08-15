from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from app.database import Base


class FatigueEvent(Base):
    __tablename__ = "fatigue_events"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    fatigue_score = Column(Float, default=0.0)       # 0-100
    risk_level = Column(String(20), default="SAFE")  # SAFE/LOW/MEDIUM/HIGH/CRITICAL
    work_duration_minutes = Column(Integer, default=0)
    break_count = Column(Integer, default=0)
    activity_level = Column(Float, default=0.5)      # 0-1 (low=0, high=1)
    contributing_factors = Column(JSON, default=list)
    recommendation = Column(String(500), nullable=True)

    def __repr__(self):
        return f"<FatigueEvent id={self.id} worker_id={self.worker_id} score={self.fatigue_score}>"
