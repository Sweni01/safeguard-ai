from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from app.database import Base


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    total_score = Column(Float, default=0.0)         # 0-100
    risk_level = Column(String(20), default="SAFE")  # SAFE/LOW/MEDIUM/HIGH/CRITICAL

    # Component scores (0-100 each)
    ppe_score = Column(Float, default=0.0)
    fatigue_score = Column(Float, default=0.0)
    behavior_score = Column(Float, default=0.0)
    environmental_score = Column(Float, default=0.0)
    exposure_score = Column(Float, default=0.0)

    explanation = Column(JSON, default=dict)  # Breakdown and contributing factors

    def __repr__(self):
        return f"<RiskScore id={self.id} worker_id={self.worker_id} total={self.total_score}>"
