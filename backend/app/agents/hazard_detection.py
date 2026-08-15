"""Agent 5 — HazardDetectionAgent: analyses environmental sensor data."""
import random
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.environmental_event import EnvironmentalEvent
from app.models.sensor_reading import SensorReading
from app.core.risk_engine import score_to_level
from app.config import settings

# Thresholds for anomaly detection
GAS_PPM_WARNING  = 50.0
GAS_PPM_CRITICAL = 200.0
TEMP_HIGH        = 45.0   # °C
TEMP_CRITICAL    = 60.0
HUMIDITY_LOW     = 20.0
HUMIDITY_HIGH    = 85.0
AQI_WARNING      = 100.0
AQI_CRITICAL     = 200.0


class HazardDetectionAgent:

    def analyze_environment(
        self,
        db: Session,
        zone_id: int,
        sensor_data: dict = None,
    ) -> EnvironmentalEvent:
        if sensor_data is None:
            sensor_data = self._simulate_sensor_data(zone_id)

        risk_level, env_score = self._compute_risk(sensor_data)

        event = EnvironmentalEvent(
            zone_id=zone_id,
            timestamp=datetime.utcnow(),
            temperature=sensor_data.get("temperature"),
            humidity=sensor_data.get("humidity"),
            gas_level=sensor_data.get("gas_level"),
            smoke_detected=sensor_data.get("smoke_detected", False),
            fire_detected=sensor_data.get("fire_detected", False),
            air_quality_index=sensor_data.get("air_quality_index"),
            risk_level=risk_level,
            sensor_status=sensor_data.get("sensor_status", "ONLINE"),
        )
        db.add(event)

        # Persist individual sensor readings
        sensor_map = {
            "temperature": ("TEMPERATURE", "°C"),
            "humidity": ("HUMIDITY", "%"),
            "gas_level": ("GAS", "ppm"),
            "air_quality_index": ("AQI", "AQI"),
        }
        for key, (stype, unit) in sensor_map.items():
            val = sensor_data.get(key)
            if val is not None:
                anomaly = self._is_anomaly(stype, val)
                reading = SensorReading(
                    zone_id=zone_id,
                    timestamp=datetime.utcnow(),
                    sensor_type=stype,
                    value=val,
                    unit=unit,
                    is_anomaly=anomaly,
                )
                db.add(reading)

        db.commit()
        db.refresh(event)
        return event

    def get_environmental_score(self, db: Session, zone_id: int) -> float:
        """Latest environmental risk score for a zone (0-100)."""
        event = (
            db.query(EnvironmentalEvent)
            .filter(EnvironmentalEvent.zone_id == zone_id)
            .order_by(EnvironmentalEvent.timestamp.desc())
            .first()
        )
        if not event:
            return 0.0
        level_map = {"SAFE": 5, "LOW": 25, "MEDIUM": 55, "HIGH": 75, "CRITICAL": 95}
        return float(level_map.get(event.risk_level, 5))

    def _compute_risk(self, data: dict) -> tuple[str, float]:
        score = 0.0
        if data.get("fire_detected"):
            score = 100.0
        elif data.get("smoke_detected"):
            score = max(score, 80.0)

        gas = data.get("gas_level", 0)
        if gas >= GAS_PPM_CRITICAL:
            score = max(score, 90.0)
        elif gas >= GAS_PPM_WARNING:
            score = max(score, 55.0)

        temp = data.get("temperature", 25)
        if temp >= TEMP_CRITICAL:
            score = max(score, 85.0)
        elif temp >= TEMP_HIGH:
            score = max(score, 50.0)

        aqi = data.get("air_quality_index", 50)
        if aqi >= AQI_CRITICAL:
            score = max(score, 70.0)
        elif aqi >= AQI_WARNING:
            score = max(score, 40.0)

        return score_to_level(score), round(score, 2)

    def _is_anomaly(self, sensor_type: str, value: float) -> bool:
        anomaly_thresholds = {
            "TEMPERATURE": TEMP_HIGH,
            "GAS": GAS_PPM_WARNING,
            "AQI": AQI_WARNING,
            "HUMIDITY": HUMIDITY_HIGH,
        }
        return value > anomaly_thresholds.get(sensor_type, float("inf"))

    def _simulate_sensor_data(self, zone_id: int, scenario: str = "normal") -> dict:
        """Generate realistic sensor readings for demo mode."""
        if scenario == "fire":
            return {
                "temperature": round(random.uniform(70, 120), 1),
                "humidity": round(random.uniform(10, 30), 1),
                "gas_level": round(random.uniform(300, 600), 1),
                "smoke_detected": True,
                "fire_detected": True,
                "air_quality_index": round(random.uniform(250, 400), 1),
                "sensor_status": "ONLINE",
            }
        elif scenario == "gas_leak":
            return {
                "temperature": round(random.uniform(25, 40), 1),
                "humidity": round(random.uniform(40, 70), 1),
                "gas_level": round(random.uniform(150, 350), 1),
                "smoke_detected": False,
                "fire_detected": False,
                "air_quality_index": round(random.uniform(150, 250), 1),
                "sensor_status": "ONLINE",
            }
        return {
            "temperature": round(random.gauss(28, 5), 1),
            "humidity": round(random.gauss(55, 10), 1),
            "gas_level": round(max(0, random.gauss(15, 8)), 1),
            "smoke_detected": random.random() < 0.02,
            "fire_detected": False,
            "air_quality_index": round(max(0, random.gauss(60, 20)), 1),
            "sensor_status": "ONLINE",
        }
