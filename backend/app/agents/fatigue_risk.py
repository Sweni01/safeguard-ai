"""Agent 3 — FatigueRiskAgent: estimates worker fatigue from shift data."""
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.fatigue_event import FatigueEvent
from app.core.risk_engine import score_to_level


FATIGUE_THRESHOLDS = {
    "SAFE":     (0, 24),
    "LOW":      (25, 49),
    "MEDIUM":   (50, 69),
    "HIGH":     (70, 84),
    "CRITICAL": (85, 100),
}


class FatigueRiskAgent:

    def _compute_fatigue_score(
        self,
        work_duration_minutes: int,
        break_count: int,
        activity_level: float,
    ) -> float:
        """
        Heuristic fatigue scoring:
        - Duration component:   0-60 pts based on hours (linear up to 12h)
        - Break bonus:          -5 pts per break (min score 0)
        - Activity multiplier:  high physical activity increases score
        """
        hours = work_duration_minutes / 60.0

        # Duration score: 0–12 h maps to 0–60
        duration_score = min(60.0, (hours / 12.0) * 60.0)

        # Break benefit: each 30-min break reduces by 5 (max 3 breaks counted)
        break_bonus = min(3, break_count) * 5.0

        # Activity level (0-1) multiplier: low=0.8, medium=1.0, high=1.3
        if activity_level < 0.3:
            activity_mult = 0.8
        elif activity_level < 0.7:
            activity_mult = 1.0
        else:
            activity_mult = 1.3

        raw = (duration_score - break_bonus) * activity_mult
        return round(max(0.0, min(100.0, raw)), 2)

    def estimate_fatigue(
        self,
        db: Session,
        worker_id: int,
        work_duration_minutes: int,
        break_count: int = 0,
        activity_level: float = 0.5,
    ) -> FatigueEvent:
        score = self._compute_fatigue_score(work_duration_minutes, break_count, activity_level)
        risk_level = score_to_level(score)
        factors = self._contributing_factors(score, work_duration_minutes, break_count, activity_level)
        recommendation = self._recommend(risk_level)

        event = FatigueEvent(
            worker_id=worker_id,
            timestamp=datetime.utcnow(),
            fatigue_score=score,
            risk_level=risk_level,
            work_duration_minutes=work_duration_minutes,
            break_count=break_count,
            activity_level=activity_level,
            contributing_factors=factors,
            recommendation=recommendation,
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    def _contributing_factors(
        self,
        score: float,
        duration: int,
        breaks: int,
        activity: float,
    ) -> list:
        factors = []
        hours = duration / 60.0
        if hours > 8:
            factors.append(f"Extended shift: {hours:.1f} hours worked")
        if breaks == 0 and hours > 4:
            factors.append("No breaks taken during shift")
        elif breaks < 2 and hours > 6:
            factors.append(f"Insufficient breaks ({breaks}) for shift duration")
        if activity > 0.7:
            factors.append("High physical activity level detected")
        if score >= 70:
            factors.append("Fatigue score above safe threshold — rest required")
        return factors

    def _recommend(self, risk_level: str) -> str:
        recs = {
            "SAFE":     "Continue monitoring. Current fatigue level is acceptable.",
            "LOW":      "Consider a short break within the next hour.",
            "MEDIUM":   "Schedule a 15-minute rest break immediately.",
            "HIGH":     "Mandatory 30-minute break required. Reassign heavy tasks.",
            "CRITICAL": "Immediate rest required. Worker must be relieved from duty.",
        }
        return recs.get(risk_level, "Monitor worker closely.")

    def get_fatigue_score(self, db: Session, worker_id: int) -> float:
        """Get the latest fatigue score for a worker."""
        event = (
            db.query(FatigueEvent)
            .filter(FatigueEvent.worker_id == worker_id)
            .order_by(FatigueEvent.timestamp.desc())
            .first()
        )
        return event.fatigue_score if event else 0.0
