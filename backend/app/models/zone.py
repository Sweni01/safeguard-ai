import enum
from sqlalchemy import Column, Integer, String, Float, Boolean, Enum as SAEnum, JSON
from app.database import Base


class ZoneType(str, enum.Enum):
    PRODUCTION = "PRODUCTION"
    RESTRICTED = "RESTRICTED"
    HAZARDOUS = "HAZARDOUS"
    SAFE = "SAFE"
    EMERGENCY_EXIT = "EMERGENCY_EXIT"
    ASSEMBLY = "ASSEMBLY"


class Zone(Base):
    __tablename__ = "zones"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    zone_type = Column(SAEnum(ZoneType), nullable=False, default=ZoneType.PRODUCTION)
    risk_level = Column(Float, default=0.0)  # 0-100
    coordinates = Column(JSON, nullable=True)  # {"x": 0, "y": 0, "width": 100, "height": 100}
    is_active = Column(Boolean, default=True)

    def __repr__(self):
        return f"<Zone id={self.id} name={self.name} type={self.zone_type}>"
