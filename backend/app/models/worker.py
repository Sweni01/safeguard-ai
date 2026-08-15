import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum as SAEnum, ForeignKey
from app.database import Base


class ShiftType(str, enum.Enum):
    DAY = "DAY"
    NIGHT = "NIGHT"
    EVENING = "EVENING"


class WorkerStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    BREAK = "BREAK"
    OFFLINE = "OFFLINE"


class Worker(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True)
    worker_id = Column(String(20), unique=True, nullable=False, index=True)  # e.g. W-101
    name = Column(String(100), nullable=False)
    department = Column(String(100), nullable=False)
    shift = Column(SAEnum(ShiftType), nullable=False, default=ShiftType.DAY)
    current_zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    status = Column(SAEnum(WorkerStatus), nullable=False, default=WorkerStatus.ACTIVE)
    current_risk_score = Column(Float, default=0.0)
    current_fatigue_score = Column(Float, default=0.0)
    shift_start = Column(DateTime, nullable=True)
    total_work_minutes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Worker id={self.id} worker_id={self.worker_id} name={self.name}>"
