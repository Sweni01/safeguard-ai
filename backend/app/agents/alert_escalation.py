"""Agent 8 — AlertEscalationAgent: creates bilingual alerts with escalation logic."""
import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.alert import Alert
from app.core.notifications import dispatch

# Gujarati translations for common alert messages
_GU_TRANSLATIONS = {
    "PPE_VIOLATION":         "PPE ઉલ્લંઘન: કર્મચારીએ જરૂરી સુરક્ષા સાધનો પહેર્યા નથી.",
    "HIGH_FATIGUE":          "ઉચ્ચ થાક: કર્મચારીને તાત્કાલિક આરામ આવશ્યક છે.",
    "RESTRICTED_ZONE_ENTRY": "પ્રતિબંધિત ઝોન: કર્મચારી અધિકૃત વિસ્તારમાં પ્રવેશ્યો.",
    "ENVIRONMENTAL_HAZARD":  "પર્યાવરણ જોખમ: ઝોનમાં ખતરનાક સ્થિતિ શોધાઈ.",
    "HIGH_RISK_SCORE":       "ઉચ્ચ જોખમ: કર્મચારીનો જોખમ સ્કોર ખૂબ ઊંચો છે.",
    "CRITICAL_RISK":         "ગંભીર જોખમ: તાત્કાલિક ધ્યાન આવશ્યક છે!",
    "FIRE_DETECTED":         "આગ શોધાઈ: ઝોન ખાલી કરો! તાત્કાલિક ઈમરજન્સી.",
    "GAS_LEAK":              "ગેસ લીક: ઝોન ખાલી કરો અને વેન્ટિલેશન ચાલુ કરો.",
    "UNSAFE_BEHAVIOR":       "અસુરક્ષિત વ્યવહાર: કર્મચારીનું અસુરક્ષિત કૃત્ય શોધાયું.",
    "NEAR_MISS":             "નજીક ચૂક: ઘટના ટળી — સ્થળ સુરક્ષા ચકાસો.",
}

ESCALATION_CHAIN = {
    "INFO":     "worker",
    "WARNING":  "supervisor",
    "HIGH":     "safety_officer",
    "CRITICAL": "emergency",
}


class AlertEscalationAgent:

    def create_alert(
        self,
        db: Session,
        worker_id: int,
        alert_type: str,
        severity: str,
        details: str = "",
        zone_id: int = None,
    ) -> Alert:
        alert_id = f"ALT-{uuid.uuid4().hex[:8].upper()}"
        message_en = self._build_message(alert_type, details, severity)
        message_gu = _GU_TRANSLATIONS.get(alert_type, message_en)
        escalated_to = ESCALATION_CHAIN.get(severity, "supervisor")

        alert = Alert(
            alert_id=alert_id,
            worker_id=worker_id,
            zone_id=zone_id,
            timestamp=datetime.utcnow(),
            alert_type=alert_type,
            severity=severity,
            message=message_en,
            message_gujarati=message_gu,
            is_acknowledged=False,
            escalated_to=escalated_to,
        )
        db.add(alert)
        db.commit()
        db.refresh(alert)

        # Dispatch notification
        dispatch(severity, worker_id=str(worker_id), message=message_en)
        return alert

    def acknowledge_alert(
        self,
        db: Session,
        alert_id: int,
        acknowledged_by: int,
    ) -> Alert:
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if alert:
            alert.is_acknowledged = True
            alert.acknowledged_by = acknowledged_by
            alert.acknowledged_at = datetime.utcnow()
            db.commit()
            db.refresh(alert)
        return alert

    def get_active_alerts(self, db: Session, limit: int = 50) -> list:
        return (
            db.query(Alert)
            .filter(Alert.is_acknowledged == False)  # noqa: E712
            .order_by(Alert.timestamp.desc())
            .limit(limit)
            .all()
        )

    def _build_message(self, alert_type: str, details: str, severity: str) -> str:
        base_messages = {
            "PPE_VIOLATION":         "PPE violation detected. Worker is missing required safety equipment.",
            "HIGH_FATIGUE":          "High fatigue detected. Worker requires immediate rest.",
            "RESTRICTED_ZONE_ENTRY": "Worker entered a restricted zone without authorization.",
            "ENVIRONMENTAL_HAZARD":  "Environmental hazard detected in zone.",
            "HIGH_RISK_SCORE":       "Worker risk score has exceeded safe threshold.",
            "CRITICAL_RISK":         "CRITICAL: Immediate attention required for worker safety.",
            "FIRE_DETECTED":         "FIRE DETECTED — Evacuate zone immediately!",
            "GAS_LEAK":              "Gas leak detected — evacuate and activate ventilation.",
            "UNSAFE_BEHAVIOR":       "Unsafe behavior detected for worker.",
            "NEAR_MISS":             "Near miss event recorded — investigate site hazards.",
        }
        base = base_messages.get(alert_type, f"Safety alert: {alert_type}")
        return f"[{severity}] {base}{' — ' + details if details else ''}"
