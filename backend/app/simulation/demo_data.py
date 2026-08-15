"""
Demo data generator: creates 50+ workers, 8 zones, and historical events.
"""
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

from app.models.worker import Worker, ShiftType, WorkerStatus
from app.models.zone import Zone, ZoneType
from app.models.ppe_event import PPEEvent
from app.models.fatigue_event import FatigueEvent
from app.models.behavior_event import BehaviorEvent
from app.models.environmental_event import EnvironmentalEvent
from app.models.incident import Incident, IncidentSeverity, IncidentStatus
from app.models.alert import Alert
from app.models.risk_score import RiskScore

random.seed(7)

# ---------------------------------------------------------------------------
# Zone definitions
# ---------------------------------------------------------------------------

ZONE_DEFINITIONS = [
    {
        "name": "Zone A — Production Floor",
        "zone_type": ZoneType.PRODUCTION,
        "risk_level": 35.0,
        "coordinates": {"x": 50,  "y": 50,  "width": 200, "height": 150},
    },
    {
        "name": "Zone B — Chemical Processing",
        "zone_type": ZoneType.HAZARDOUS,
        "risk_level": 65.0,
        "coordinates": {"x": 300, "y": 50,  "width": 150, "height": 150},
    },
    {
        "name": "Zone C — Restricted Lab",
        "zone_type": ZoneType.RESTRICTED,
        "risk_level": 55.0,
        "coordinates": {"x": 500, "y": 50,  "width": 120, "height": 120},
    },
    {
        "name": "Zone D — Pharmaceutical",
        "zone_type": ZoneType.PRODUCTION,
        "risk_level": 40.0,
        "coordinates": {"x": 50,  "y": 250, "width": 200, "height": 150},
    },
    {
        "name": "Zone E — Maintenance Workshop",
        "zone_type": ZoneType.PRODUCTION,
        "risk_level": 45.0,
        "coordinates": {"x": 300, "y": 250, "width": 150, "height": 150},
    },
    {
        "name": "Zone F — Hazardous Storage",
        "zone_type": ZoneType.HAZARDOUS,
        "risk_level": 80.0,
        "coordinates": {"x": 500, "y": 250, "width": 120, "height": 120},
    },
    {
        "name": "Emergency Exit 1",
        "zone_type": ZoneType.EMERGENCY_EXIT,
        "risk_level": 5.0,
        "coordinates": {"x": 680, "y": 50,  "width": 60,  "height": 60},
    },
    {
        "name": "Assembly Point",
        "zone_type": ZoneType.ASSEMBLY,
        "risk_level": 2.0,
        "coordinates": {"x": 680, "y": 250, "width": 80,  "height": 80},
    },
]

# ---------------------------------------------------------------------------
# Worker pool
# ---------------------------------------------------------------------------

_DEPARTMENTS = [
    "Chemical Processing",
    "Pharmaceutical",
    "Manufacturing",
    "Quality Control",
    "Maintenance",
]

_SHIFTS = [ShiftType.DAY, ShiftType.NIGHT, ShiftType.EVENING]

_NAMES = [
    "Arjun Patel", "Priya Shah", "Rahul Mehta", "Sneha Joshi", "Vikram Desai",
    "Anita Verma", "Suresh Kumar", "Kavita Singh", "Deepak Nair", "Meena Rao",
    "Ravi Sharma", "Pooja Gupta", "Amit Thakur", "Geeta Pillai", "Nikhil Iyer",
    "Sonal Bhat", "Kiran Reddy", "Tushar Chavan", "Rekha Patil", "Manish Soni",
    "Jignesh Prajapati", "Bhavna Trivedi", "Chirag Parmar", "Dhruvi Bhatt", "Farhan Sheikh",
    "Hetal Modi", "Imran Khan", "Jalpa Solanki", "Keyur Rathod", "Lata Pandya",
    "Mayur Vyas", "Nisha Kapoor", "Om Chauhan", "Pallavi Jain", "Qasim Mirza",
    "Ritu Agrawal", "Samir Tiwari", "Tina Malhotra", "Usha Nair", "Varsha Patel",
    "Wasim Ansari", "Xenia Rodrigues", "Yogesh Dubey", "Zara Siddiqui", "Abhay Goyal",
    "Bina Lal", "Chandan Das", "Divya Bose", "Eshan Mishra", "Falguni Naik",
    "Girish Acharya", "Harini Subramanian",
]

# Risk profile distribution for demo variety
_RISK_PROFILES = [
    {"name": "safe",     "weight": 0.40, "risk": (5,  25),  "fatigue": (5,  20)},
    {"name": "low",      "weight": 0.25, "risk": (26, 49),  "fatigue": (20, 45)},
    {"name": "medium",   "weight": 0.20, "risk": (50, 69),  "fatigue": (45, 65)},
    {"name": "high",     "weight": 0.10, "risk": (70, 84),  "fatigue": (65, 80)},
    {"name": "critical", "weight": 0.05, "risk": (85, 100), "fatigue": (80, 100)},
]


def _pick_profile() -> dict:
    rand = random.random()
    cumulative = 0.0
    for profile in _RISK_PROFILES:
        cumulative += profile["weight"]
        if rand <= cumulative:
            return profile
    return _RISK_PROFILES[0]


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def create_zones(db: Session) -> list:
    zones = []
    for zdef in ZONE_DEFINITIONS:
        existing = db.query(Zone).filter(Zone.name == zdef["name"]).first()
        if existing:
            zones.append(existing)
            continue
        zone = Zone(
            name=zdef["name"],
            zone_type=zdef["zone_type"],
            risk_level=zdef["risk_level"],
            coordinates=zdef["coordinates"],
            is_active=True,
        )
        db.add(zone)
        zones.append(zone)
    db.commit()
    for z in zones:
        db.refresh(z)
    return zones


def create_workers(db: Session, zones: list) -> list:
    workers = []
    for idx, name in enumerate(_NAMES):
        worker_id_str = f"W-{101 + idx}"
        existing = db.query(Worker).filter(Worker.worker_id == worker_id_str).first()
        if existing:
            workers.append(existing)
            continue

        dept     = _DEPARTMENTS[idx % len(_DEPARTMENTS)]
        shift    = _SHIFTS[idx % len(_SHIFTS)]
        profile  = _pick_profile()
        risk_s   = round(random.uniform(*profile["risk"]), 1)
        fatigue_s = round(random.uniform(*profile["fatigue"]), 1)

        # Assign to a zone (last 2 zones as break/offline zones)
        zone = zones[idx % max(len(zones) - 2, 1)]
        work_mins = random.randint(60, 600)
        shift_start = datetime.utcnow() - timedelta(minutes=work_mins)

        status = WorkerStatus.ACTIVE
        if random.random() < 0.07:
            status = WorkerStatus.BREAK
        elif random.random() < 0.05:
            status = WorkerStatus.OFFLINE

        worker = Worker(
            worker_id=worker_id_str,
            name=name,
            department=dept,
            shift=shift,
            current_zone_id=zone.id,
            status=status,
            current_risk_score=risk_s,
            current_fatigue_score=fatigue_s,
            shift_start=shift_start,
            total_work_minutes=work_mins,
        )
        db.add(worker)
        workers.append(worker)

    db.commit()
    for w in workers:
        db.refresh(w)
    return workers


def create_historical_events(db: Session, workers: list, zones: list):
    """Create 7-day historical PPE, fatigue, and environmental events."""
    import uuid as _uuid
    now = datetime.utcnow()
    # Use a short uuid suffix so re-runs never collide
    _run_tag = _uuid.uuid4().hex[:6].upper()
    incident_counter = [1]

    for day_offset in range(7, 0, -1):
        day_time = now - timedelta(days=day_offset)

        # PPE events — one per active worker per day
        for worker in workers[:40]:
            missing_rate = 0.08 if worker.current_risk_score < 50 else 0.20
            ppe_items = ["helmet", "vest", "gloves", "goggles", "shoes", "mask"]
            ppe_data = {item: random.random() > missing_rate for item in ppe_items}
            violations = [k for k, v in ppe_data.items() if not v]
            compliance = (len(ppe_items) - len(violations)) / len(ppe_items) * 100

            db.add(PPEEvent(
                worker_id=worker.id,
                timestamp=day_time + timedelta(hours=random.randint(1, 10)),
                helmet=int(ppe_data["helmet"]),
                vest=int(ppe_data["vest"]),
                gloves=int(ppe_data["gloves"]),
                goggles=int(ppe_data["goggles"]),
                shoes=int(ppe_data["shoes"]),
                mask=int(ppe_data["mask"]),
                compliance_percentage=round(compliance, 1),
                violations=violations,
                confidence=round(random.uniform(0.88, 0.99), 3),
            ))

        # Fatigue events
        for worker in workers[:40]:
            duration = worker.total_work_minutes or random.randint(120, 600)
            breaks = random.randint(0, 3)
            fatigue = min(100, (duration / 12 / 60) * 60 - breaks * 5)
            db.add(FatigueEvent(
                worker_id=worker.id,
                timestamp=day_time + timedelta(hours=random.randint(4, 11)),
                fatigue_score=round(max(0, fatigue), 1),
                risk_level="SAFE" if fatigue < 25 else "MEDIUM" if fatigue < 60 else "HIGH",
                work_duration_minutes=duration,
                break_count=breaks,
                activity_level=round(random.uniform(0.2, 0.9), 2),
                contributing_factors=[],
            ))

        # Environmental events per zone
        for zone in zones:
            smoke = zone.zone_type == ZoneType.HAZARDOUS and random.random() < 0.03
            gas = round(random.gauss(15 + zone.risk_level * 0.3, 8), 1) if zone.zone_type == ZoneType.HAZARDOUS else round(random.gauss(8, 4), 1)
            db.add(EnvironmentalEvent(
                zone_id=zone.id,
                timestamp=day_time + timedelta(hours=random.randint(0, 23)),
                temperature=round(random.gauss(30, 6), 1),
                humidity=round(random.gauss(55, 10), 1),
                gas_level=max(0, gas),
                smoke_detected=smoke,
                fire_detected=False,
                air_quality_index=round(random.gauss(60, 20), 1),
                risk_level="MEDIUM" if zone.zone_type == ZoneType.HAZARDOUS else "SAFE",
                sensor_status="ONLINE",
            ))

        # A few incidents per day
        num_incidents = random.randint(1, 4)
        severities = [IncidentSeverity.INFO, IncidentSeverity.WARNING, IncidentSeverity.HIGH, IncidentSeverity.CRITICAL]
        severity_weights = [0.40, 0.35, 0.18, 0.07]
        inc_types = [
            "PPE_VIOLATION", "HIGH_FATIGUE", "RESTRICTED_ZONE_ENTRY",
            "ENVIRONMENTAL_HAZARD", "UNSAFE_BEHAVIOR", "NEAR_MISS",
        ]
        for _ in range(num_incidents):
            wkr = random.choice(workers[:40])
            zn = random.choice(zones)
            sev_idx = random.choices(range(4), weights=severity_weights)[0]
            sev = severities[sev_idx]
            inc_id = f"INC-{_run_tag}-{incident_counter[0]:03d}"
            incident_counter[0] += 1
            db.add(Incident(
                incident_id=inc_id,
                worker_id=wkr.id,
                zone_id=zn.id,
                timestamp=day_time + timedelta(hours=random.randint(0, 22)),
                incident_type=random.choice(inc_types),
                severity=sev,
                ai_confidence=round(random.uniform(0.75, 0.99), 3),
                risk_score=round(random.uniform(30, 95), 1),
                description=f"AI-detected safety event for worker {wkr.worker_id}",
                recommended_action="Review and address the flagged safety concern.",
                status=random.choices(
                    [IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED, IncidentStatus.RESOLVED],
                    weights=[0.3, 0.3, 0.4]
                )[0],
            ))

    db.commit()
