from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from app.database import Base


class PPEEvent(Base):
    __tablename__ = "ppe_events"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    # Individual PPE compliance (True = worn, False = missing)
    helmet = Column(Integer, default=1)   # using int as bool for SQLite compat
    vest = Column(Integer, default=1)
    gloves = Column(Integer, default=1)
    goggles = Column(Integer, default=1)
    shoes = Column(Integer, default=1)
    mask = Column(Integer, default=1)

    compliance_percentage = Column(Float, default=100.0)  # 0-100
    violations = Column(JSON, default=list)               # ["helmet", "gloves"]
    confidence = Column(Float, default=0.95)              # AI confidence 0-1

    def __repr__(self):
        return f"<PPEEvent id={self.id} worker_id={self.worker_id} compliance={self.compliance_percentage}>"
