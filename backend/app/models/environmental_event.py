from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey
from app.database import Base


class EnvironmentalEvent(Base):
    __tablename__ = "environmental_events"

    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    temperature = Column(Float, nullable=True)      # Celsius
    humidity = Column(Float, nullable=True)         # %
    gas_level = Column(Float, nullable=True)        # ppm
    smoke_detected = Column(Boolean, default=False)
    fire_detected = Column(Boolean, default=False)
    air_quality_index = Column(Float, nullable=True)  # 0-500 AQI
    risk_level = Column(String(20), default="SAFE")
    sensor_status = Column(String(20), default="ONLINE")  # ONLINE/OFFLINE/FAULT

    def __repr__(self):
        return f"<EnvironmentalEvent id={self.id} zone_id={self.zone_id} risk={self.risk_level}>"
