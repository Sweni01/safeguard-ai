from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from app.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(String(30), unique=True, nullable=False, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    alert_type = Column(String(100), nullable=False)
    severity = Column(String(20), nullable=False, default="INFO")
    message = Column(String(500), nullable=False)
    message_gujarati = Column(String(500), nullable=True)

    is_acknowledged = Column(Boolean, default=False)
    acknowledged_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)
    escalated_to = Column(String(100), nullable=True)

    def __repr__(self):
        return f"<Alert id={self.id} alert_id={self.alert_id} severity={self.severity}>"
