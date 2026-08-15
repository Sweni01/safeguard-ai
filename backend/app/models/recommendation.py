from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from app.database import Base


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    risk_type = Column(String(100), nullable=False)            # PPE/FATIGUE/BEHAVIOR/ENVIRONMENTAL
    recommendation_en = Column(String(1000), nullable=False)   # English
    recommendation_gu = Column(String(1000), nullable=True)    # Gujarati
    priority = Column(String(20), default="MEDIUM")            # LOW/MEDIUM/HIGH/CRITICAL
    is_acted_upon = Column(Boolean, default=False)

    def __repr__(self):
        return f"<Recommendation id={self.id} worker_id={self.worker_id} risk_type={self.risk_type}>"
