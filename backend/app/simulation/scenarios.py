"""
7 demo scenarios for SAFEGUARD AI.
Each scenario modifies worker state, triggers agents, and returns an event log.
"""
from datetime import datetime
from sqlalchemy.orm import Session

from app.agents.ppe_compliance import PPEComplianceAgent
from app.agents.fatigue_risk import FatigueRiskAgent
from app.agents.unsafe_behavior import UnsafeBehaviorAgent
from app.agents.hazard_detection import HazardDetectionAgent
from app.agents.risk_fusion import RiskFusionAgent
from app.agents.alert_escalation import AlertEscalationAgent
from app.agents.recommendation import RecommendationAgent
from app.models.worker import Worker, WorkerStatus
from app.models.incident import Incident, IncidentSeverity, IncidentStatus
from app.models.zone import Zone

import uuid

ppe_agent       = PPEComplianceAgent()
fatigue_agent   = FatigueRiskAgent()
behavior_agent  = UnsafeBehaviorAgent()
hazard_agent    = HazardDetectionAgent()
fusion_agent    = RiskFusionAgent()
alert_agent     = AlertEscalationAgent()
rec_agent       = RecommendationAgent()

SCENARIO_REGISTRY = {}


def _register(fn):
    SCENARIO_REGISTRY[fn.__name__] = fn
    return fn


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _get_worker_and_zone(db: Session, worker_idx: int = 0, zone_idx: int = 0):
    workers = db.query(Worker).all()
    zones   = db.query(Zone).all()
    worker  = workers[worker_idx % max(len(workers), 1)]
    zone    = zones[zone_idx % max(len(zones), 1)]
    return worker, zone


def _make_incident(db: Session, worker, zone, inc_type, severity, description, recommended_action):
    inc_id = f"INC-SIM-{uuid.uuid4().hex[:6].upper()}"
    inc = Incident(
        incident_id=inc_id,
        worker_id=worker.id,
        zone_id=zone.id,
        timestamp=datetime.utcnow(),
        incident_type=inc_type,
        severity=severity,
        ai_confidence=0.93,
        risk_score=worker.current_risk_score,
        description=description,
        recommended_action=recommended_action,
        status=IncidentStatus.OPEN,
    )
    db.add(inc)
    db.commit()
    db.refresh(inc)
    return inc


# ---------------------------------------------------------------------------
# Scenario 1 — Normal Worker (all safe)
# ---------------------------------------------------------------------------

@_register
def scenario_normal_worker(db: Session) -> dict:
    worker, zone = _get_worker_and_zone(db, 0, 0)
    log = []

    ppe_event = ppe_agent.analyze_ppe(db, worker.id, {
        "helmet": True, "vest": True, "gloves": True,
        "goggles": True, "shoes": True, "mask": True,
    })
    log.append({"step": 1, "action": "PPE check", "result": "100% compliant", "severity": "INFO"})

    fatigue_event = fatigue_agent.estimate_fatigue(db, worker.id, 240, 2, 0.4)
    log.append({"step": 2, "action": "Fatigue assessment", "result": f"Fatigue score: {fatigue_event.fatigue_score}", "severity": "INFO"})

    risk = fusion_agent.fuse_risk(db, worker.id)
    log.append({"step": 3, "action": "Risk fusion", "result": f"Total risk: {risk.total_score} ({risk.risk_level})", "severity": "INFO"})

    return {
        "scenario": "NormalWorker",
        "description": "All safety parameters normal. Worker is fully compliant.",
        "worker": worker.worker_id,
        "final_risk": risk.total_score,
        "risk_level": risk.risk_level,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 2 — Missing Helmet
# ---------------------------------------------------------------------------

@_register
def scenario_missing_helmet(db: Session) -> dict:
    worker, zone = _get_worker_and_zone(db, 1, 0)
    log = []

    ppe_event = ppe_agent.analyze_ppe(db, worker.id, ppe_agent.simulate_violation(["helmet"]))
    log.append({"step": 1, "action": "PPE check", "result": f"Helmet missing — compliance: {ppe_event.compliance_percentage}%", "severity": "WARNING"})

    alert = alert_agent.create_alert(db, worker.id, "PPE_VIOLATION", "WARNING", "Helmet not detected", zone.id)
    log.append({"step": 2, "action": "Alert dispatched", "result": f"Alert {alert.alert_id} → supervisor", "severity": "WARNING"})

    risk = fusion_agent.fuse_risk(db, worker.id)
    log.append({"step": 3, "action": "Risk fusion", "result": f"Total risk: {risk.total_score} ({risk.risk_level})", "severity": "WARNING"})

    inc = _make_incident(db, worker, zone, "PPE_VIOLATION", IncidentSeverity.WARNING,
                         f"Worker {worker.worker_id} detected without helmet in {zone.name}.",
                         "Supervisor to ensure helmet is worn before returning to work zone.")
    log.append({"step": 4, "action": "Incident created", "result": f"Incident {inc.incident_id} opened", "severity": "WARNING"})

    recs = rec_agent.generate_recommendation(db, [{"type": "PPE", "level": "MEDIUM"}], worker.id, inc.id)
    log.append({"step": 5, "action": "Recommendation", "result": recs[0].recommendation_en, "severity": "INFO"})

    return {
        "scenario": "MissingHelmet",
        "description": "Worker missing helmet — PPE violation detected.",
        "worker": worker.worker_id,
        "final_risk": risk.total_score,
        "risk_level": risk.risk_level,
        "alert_id": alert.alert_id,
        "incident_id": inc.incident_id,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 3 — Missing Gloves + Fatigue
# ---------------------------------------------------------------------------

@_register
def scenario_missing_gloves_and_fatigue(db: Session) -> dict:
    worker, zone = _get_worker_and_zone(db, 2, 1)
    log = []

    ppe_event = ppe_agent.analyze_ppe(db, worker.id, ppe_agent.simulate_violation(["gloves", "mask"]))
    log.append({"step": 1, "action": "PPE check", "result": f"Gloves+mask missing — {ppe_event.compliance_percentage}%", "severity": "WARNING"})

    fatigue_event = fatigue_agent.estimate_fatigue(db, worker.id, 540, 0, 0.8)
    log.append({"step": 2, "action": "Fatigue assessment", "result": f"Fatigue score: {fatigue_event.fatigue_score} ({fatigue_event.risk_level})", "severity": "HIGH"})

    alert = alert_agent.create_alert(db, worker.id, "HIGH_FATIGUE", "HIGH", f"Score {fatigue_event.fatigue_score}", zone.id)
    log.append({"step": 3, "action": "Fatigue alert", "result": f"Alert {alert.alert_id} → safety officer", "severity": "HIGH"})

    risk = fusion_agent.fuse_risk(db, worker.id)
    log.append({"step": 4, "action": "Risk fusion", "result": f"Total risk: {risk.total_score} ({risk.risk_level})", "severity": "HIGH"})

    inc = _make_incident(db, worker, zone, "COMBINED_RISK", IncidentSeverity.HIGH,
                         f"Worker {worker.worker_id}: missing gloves/mask + high fatigue.",
                         "Immediate rest break and PPE re-equip required.")
    log.append({"step": 5, "action": "Incident", "result": f"{inc.incident_id} opened", "severity": "HIGH"})

    recs = rec_agent.generate_recommendation(db, [
        {"type": "PPE", "level": "MEDIUM"}, {"type": "FATIGUE", "level": "HIGH"}
    ], worker.id, inc.id)
    log.append({"step": 6, "action": "Recommendations", "result": f"{len(recs)} recommendations generated", "severity": "INFO"})

    return {
        "scenario": "MissingGlovesAndFatigue",
        "description": "PPE violations combined with high fatigue — compounded risk.",
        "worker": worker.worker_id,
        "final_risk": risk.total_score,
        "risk_level": risk.risk_level,
        "alert_id": alert.alert_id,
        "incident_id": inc.incident_id,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 4 — Restricted Zone Entry
# ---------------------------------------------------------------------------

@_register
def scenario_restricted_zone_entry(db: Session) -> dict:
    worker, zone = _get_worker_and_zone(db, 3, 2)  # Zone C — Restricted Lab
    log = []

    behavior_event = behavior_agent.detect_behavior(db, worker.id, zone.id, "RESTRICTED_ZONE_ENTRY", 0.94)
    log.append({"step": 1, "action": "Behavior detection", "result": f"Restricted zone entry detected in {zone.name}", "severity": "HIGH"})

    alert = alert_agent.create_alert(db, worker.id, "RESTRICTED_ZONE_ENTRY", "HIGH", f"Zone: {zone.name}", zone.id)
    log.append({"step": 2, "action": "Alert dispatched", "result": f"Alert {alert.alert_id} → safety officer", "severity": "HIGH"})

    risk = fusion_agent.fuse_risk(db, worker.id)
    log.append({"step": 3, "action": "Risk fusion", "result": f"Total risk: {risk.total_score} ({risk.risk_level})", "severity": "HIGH"})

    inc = _make_incident(db, worker, zone, "RESTRICTED_ZONE_ENTRY", IncidentSeverity.HIGH,
                         f"Worker {worker.worker_id} entered {zone.name} without authorization.",
                         "Escort worker out. Investigate access control breach. Initiate incident report.")
    log.append({"step": 4, "action": "Incident", "result": f"{inc.incident_id} opened", "severity": "HIGH"})

    recs = rec_agent.generate_recommendation(db, [{"type": "BEHAVIOR", "level": "HIGH"}], worker.id, inc.id)
    log.append({"step": 5, "action": "Recommendations", "result": recs[0].recommendation_en, "severity": "INFO"})

    return {
        "scenario": "RestrictedZoneEntry",
        "description": "Unauthorized restricted zone entry detected.",
        "worker": worker.worker_id,
        "zone": zone.name,
        "final_risk": risk.total_score,
        "risk_level": risk.risk_level,
        "alert_id": alert.alert_id,
        "incident_id": inc.incident_id,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 5 — High Fatigue + PPE Violation
# ---------------------------------------------------------------------------

@_register
def scenario_high_fatigue_ppe_violation(db: Session) -> dict:
    worker, zone = _get_worker_and_zone(db, 4, 0)
    log = []

    ppe_event = ppe_agent.analyze_ppe(db, worker.id, ppe_agent.simulate_violation(["helmet", "goggles", "gloves"]))
    log.append({"step": 1, "action": "PPE check", "result": f"3 violations — {ppe_event.compliance_percentage}%", "severity": "HIGH"})

    fatigue_event = fatigue_agent.estimate_fatigue(db, worker.id, 660, 0, 0.9)
    log.append({"step": 2, "action": "Fatigue", "result": f"Score: {fatigue_event.fatigue_score} — CRITICAL", "severity": "CRITICAL"})

    alert1 = alert_agent.create_alert(db, worker.id, "PPE_VIOLATION", "HIGH", "3 items missing", zone.id)
    alert2 = alert_agent.create_alert(db, worker.id, "HIGH_FATIGUE", "CRITICAL", f"Fatigue {fatigue_event.fatigue_score}/100", zone.id)
    log.append({"step": 3, "action": "Alerts", "result": f"2 alerts dispatched — {alert2.alert_id} escalated to emergency", "severity": "CRITICAL"})

    risk = fusion_agent.fuse_risk(db, worker.id)
    log.append({"step": 4, "action": "Risk fusion", "result": f"Total risk: {risk.total_score} ({risk.risk_level})", "severity": "CRITICAL"})

    inc = _make_incident(db, worker, zone, "HIGH_COMBINED_RISK", IncidentSeverity.CRITICAL,
                         f"CRITICAL: {worker.worker_id} has extreme fatigue + multiple PPE violations.",
                         "STOP WORK ORDER. Worker must rest and re-equip. Medical assessment recommended.")
    log.append({"step": 5, "action": "Incident", "result": f"{inc.incident_id} — CRITICAL", "severity": "CRITICAL"})

    return {
        "scenario": "HighFatiguePPEViolation",
        "description": "Combined high fatigue and multiple PPE violations — CRITICAL risk.",
        "worker": worker.worker_id,
        "final_risk": risk.total_score,
        "risk_level": risk.risk_level,
        "alert_ids": [alert1.alert_id, alert2.alert_id],
        "incident_id": inc.incident_id,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 6 — Smoke/Fire Event
# ---------------------------------------------------------------------------

@_register
def scenario_smoke_fire(db: Session) -> dict:
    _, zone = _get_worker_and_zone(db, 0, 1)  # Zone B — Chemical Processing
    workers = db.query(Worker).filter(Worker.current_zone_id == zone.id).limit(5).all()
    log = []

    sensor_data = {
        "temperature": 95.0,
        "humidity": 20.0,
        "gas_level": 450.0,
        "smoke_detected": True,
        "fire_detected": True,
        "air_quality_index": 350.0,
        "sensor_status": "ONLINE",
    }
    env_event = hazard_agent.analyze_environment(db, zone.id, sensor_data)
    log.append({"step": 1, "action": "Hazard detection", "result": f"FIRE detected in {zone.name}", "severity": "CRITICAL"})

    alerts = []
    for wkr in workers:
        alert = alert_agent.create_alert(db, wkr.id, "FIRE_DETECTED", "CRITICAL", f"Fire in {zone.name}", zone.id)
        alerts.append(alert.alert_id)

    log.append({"step": 2, "action": "Emergency alerts", "result": f"{len(alerts)} workers notified — PA system activated", "severity": "CRITICAL"})

    inc = _make_incident(db, workers[0] if workers else db.query(Worker).first(), zone,
                         "FIRE_EMERGENCY", IncidentSeverity.CRITICAL,
                         f"FIRE detected in {zone.name}. Gas: 450ppm, Temp: 95°C, Smoke confirmed.",
                         "EVACUATE ALL WORKERS IMMEDIATELY. Contact fire brigade. Activate CO2 suppression.")
    log.append({"step": 3, "action": "Emergency incident", "result": f"{inc.incident_id} — CRITICAL", "severity": "CRITICAL"})

    recs = rec_agent.generate_recommendation(db, [{"type": "ENVIRONMENTAL", "level": "CRITICAL"}], None, inc.id)
    log.append({"step": 4, "action": "Recommendations", "result": recs[0].recommendation_en, "severity": "CRITICAL"})

    return {
        "scenario": "SmokeFire",
        "description": "Fire and smoke detected in chemical zone — full emergency protocol.",
        "zone": zone.name,
        "alert_ids": alerts,
        "incident_id": inc.incident_id,
        "sensor_readings": sensor_data,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario 7 — Multiple Workers, Mixed Risk
# ---------------------------------------------------------------------------

@_register
def scenario_multiple_workers(db: Session) -> dict:
    workers = db.query(Worker).limit(6).all()
    zones   = db.query(Zone).all()
    log = []

    profiles = [
        ({"helmet": True, "vest": True, "gloves": True, "goggles": True, "shoes": True, "mask": True}, 240, 2, 0.3, "SAFE"),
        ({"helmet": False, "vest": True, "gloves": True, "goggles": True, "shoes": True, "mask": True}, 360, 1, 0.5, "LOW-MEDIUM"),
        ({"helmet": True, "vest": True, "gloves": False, "goggles": False, "shoes": True, "mask": True}, 480, 0, 0.7, "MEDIUM"),
        ({"helmet": False, "vest": False, "gloves": True, "goggles": True, "shoes": True, "mask": False}, 540, 0, 0.8, "HIGH"),
        ({"helmet": True, "vest": True, "gloves": True, "goggles": True, "shoes": True, "mask": True}, 300, 3, 0.4, "SAFE"),
        ({"helmet": False, "vest": False, "gloves": False, "goggles": False, "shoes": True, "mask": False}, 660, 0, 0.95, "CRITICAL"),
    ]

    results = []
    for i, (worker, (ppe_data, duration, breaks, activity, expected_level)) in enumerate(zip(workers, profiles)):
        zone = zones[i % len(zones)]
        ppe_agent.analyze_ppe(db, worker.id, ppe_data)
        fatigue_agent.estimate_fatigue(db, worker.id, duration, breaks, activity)
        risk = fusion_agent.fuse_risk(db, worker.id)
        results.append({
            "worker_id": worker.worker_id,
            "expected": expected_level,
            "actual_risk": risk.total_score,
            "actual_level": risk.risk_level,
        })
        log.append({
            "step": i + 1,
            "action": f"Worker {worker.worker_id}",
            "result": f"Risk: {risk.total_score} ({risk.risk_level})",
            "severity": risk.risk_level,
        })

    return {
        "scenario": "MultipleWorkers",
        "description": "6 workers across mixed risk profiles — demonstrates risk distribution.",
        "results": results,
        "event_log": log,
    }


# ---------------------------------------------------------------------------
# Scenario list for API
# ---------------------------------------------------------------------------

SCENARIO_LIST = [
    {"id": "scenario_normal_worker",           "name": "Normal Worker",               "description": "All safety parameters normal.",                            "severity": "INFO"},
    {"id": "scenario_missing_helmet",          "name": "Missing Helmet",              "description": "Worker without helmet in production zone.",                "severity": "WARNING"},
    {"id": "scenario_missing_gloves_and_fatigue", "name": "Missing Gloves + Fatigue", "description": "PPE violation combined with elevated fatigue.",            "severity": "HIGH"},
    {"id": "scenario_restricted_zone_entry",   "name": "Restricted Zone Entry",       "description": "Unauthorized entry into restricted lab.",                  "severity": "HIGH"},
    {"id": "scenario_high_fatigue_ppe_violation","name": "High Fatigue + PPE Violation","description": "Multiple PPE violations and critical fatigue level.",    "severity": "CRITICAL"},
    {"id": "scenario_smoke_fire",              "name": "Smoke/Fire Emergency",        "description": "Fire and smoke in chemical processing zone.",              "severity": "CRITICAL"},
    {"id": "scenario_multiple_workers",        "name": "Multiple Workers Mixed Risk", "description": "6 workers demonstrating full risk distribution.",           "severity": "MIXED"},
]


def run_scenario(scenario_id: str, db: Session) -> dict:
    fn = SCENARIO_REGISTRY.get(scenario_id)
    if not fn:
        raise ValueError(f"Unknown scenario: {scenario_id}. Available: {list(SCENARIO_REGISTRY.keys())}")
    return fn(db)
