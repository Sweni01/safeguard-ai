"""Agent 2 — PPEComplianceAgent: analyses PPE compliance from CV data."""
import random
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.ppe_event import PPEEvent
from app.config import settings

PPE_ITEMS = ["helmet", "vest", "gloves", "goggles", "shoes", "mask"]
PPE_WEIGHTS = {"helmet": 1.5, "vest": 1.0, "gloves": 1.0, "goggles": 1.2, "shoes": 1.0, "mask": 1.3}


class PPEComplianceAgent:

    def calculate_compliance(self, ppe_data: dict) -> tuple[float, list]:
        """Returns (compliance_percentage, violations_list)."""
        violations = [item for item in PPE_ITEMS if not ppe_data.get(item, True)]
        if not violations:
            return 100.0, []
        total_weight = sum(PPE_WEIGHTS.values())
        missing_weight = sum(PPE_WEIGHTS[v] for v in violations)
        compliance = ((total_weight - missing_weight) / total_weight) * 100.0
        return round(compliance, 1), violations

    def analyze_ppe(self, db: Session, worker_id: int, ppe_data: dict = None) -> PPEEvent:
        """Analyse PPE for a worker. In simulation mode, ppe_data can be None → auto-generate."""
        if ppe_data is None:
            ppe_data = self._simulate_ppe_data()

        compliance, violations = self.calculate_compliance(ppe_data)
        confidence = round(random.uniform(0.88, 0.99), 3) if settings.DEMO_MODE else 0.95

        event = PPEEvent(
            worker_id=worker_id,
            timestamp=datetime.utcnow(),
            helmet=int(ppe_data.get("helmet", True)),
            vest=int(ppe_data.get("vest", True)),
            gloves=int(ppe_data.get("gloves", True)),
            goggles=int(ppe_data.get("goggles", True)),
            shoes=int(ppe_data.get("shoes", True)),
            mask=int(ppe_data.get("mask", True)),
            compliance_percentage=compliance,
            violations=violations,
            confidence=confidence,
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    def _simulate_ppe_data(self, missing_rate: float = 0.10) -> dict:
        """Generate realistic random PPE data."""
        return {item: random.random() > missing_rate for item in PPE_ITEMS}

    def simulate_violation(self, items: list) -> dict:
        """Force specific items to be missing for scenario testing."""
        return {item: item not in items for item in PPE_ITEMS}

    def get_compliance_score_for_risk(self, compliance_percentage: float) -> float:
        """Converts compliance % to a 0-100 risk score (100% → 0 risk, 0% → 100 risk)."""
        return round(100.0 - compliance_percentage, 2)
