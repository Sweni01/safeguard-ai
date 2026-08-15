from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from app.database import Base


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    sensor_type = Column(String(50), nullable=False)  # TEMPERATURE/GAS/SMOKE/HUMIDITY/AQI
    value = Column(Float, nullable=False)
    unit = Column(String(20), nullable=True)           # °C, ppm, %, etc.
    is_anomaly = Column(Boolean, default=False)

    def __repr__(self):
        return f"<SensorReading id={self.id} zone_id={self.zone_id} type={self.sensor_type} value={self.value}>"
