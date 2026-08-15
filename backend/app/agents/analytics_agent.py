"""Agent 10 — AnalyticsAgent: computes KPIs, trends, and actionable insights."""
from datetime import datetime, timedelta
from collections import defaultdict
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.worker import Worker, WorkerStatus
from app.models.incident import Incident, IncidentSeverity, IncidentStatus
from app.models.alert import Alert
from app.models.ppe_event import PPEEvent
from app.models.fatigue_event import FatigueEvent
from app.models.zone import Zone
from app.models.risk_score import RiskScore


class AnalyticsAgent:

    # ------------------------------------------------------------------
    # Dashboard KPIs
    # ------------------------------------------------------------------

    def get_dashboard_kpis(self, db: Session) -> dict:
        total  = db.query(Worker).count()
        active = db.query(Worker).filter(Worker.status == WorkerStatus.ACTIVE).count()

        # Risk distribution
        workers = db.query(Worker).all()
        risk_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "SAFE_LOW": 0}
        total_risk = 0.0
        total_fatigue = 0.0
        for w in workers:
            s = w.current_risk_score or 0.0
            total_risk += s
            total_fatigue += (w.current_fatigue_score or 0.0)
            if s >= 85:
                risk_counts["CRITICAL"] += 1
            elif s >= 70:
                risk_counts["HIGH"] += 1
            elif s >= 50:
                risk_counts["MEDIUM"] += 1
            else:
                risk_counts["SAFE_LOW"] += 1

        open_incidents = db.query(Incident).filter(
            Incident.status.in_([IncidentStatus.OPEN, IncidentStatus.ACKNOWLEDGED, IncidentStatus.INVESTIGATING])
        ).count()

        unacked_alerts = db.query(Alert).filter(Alert.is_acknowledged == False).count()  # noqa: E712

        # PPE compliance (last 24 h average)
        cutoff = datetime.utcnow() - timedelta(hours=24)
        ppe_avg = db.query(func.avg(PPEEvent.compliance_percentage)).filter(
            PPEEvent.timestamp >= cutoff
        ).scalar() or 100.0

        return {
            "total_workers": total,
            "active_workers": active,
            "critical_risk_count": risk_counts["CRITICAL"],
            "high_risk_count": risk_counts["HIGH"],
            "medium_risk_count": risk_counts["MEDIUM"],
            "safe_workers": risk_counts["SAFE_LOW"],
            "open_incidents": open_incidents,
            "unacknowledged_alerts": unacked_alerts,
            "avg_ppe_compliance": round(float(ppe_avg), 1),
            "avg_fatigue_score": round(total_fatigue / max(total, 1), 1),
            "avg_risk_score": round(total_risk / max(total, 1), 1),
        }

    # ------------------------------------------------------------------
    # Zone heatmap
    # ------------------------------------------------------------------

    def get_zone_risk_heatmap(self, db: Session) -> list:
        zones = db.query(Zone).filter(Zone.is_active == True).all()  # noqa: E712
        result = []
        for zone in zones:
            worker_count = db.query(Worker).filter(Worker.current_zone_id == zone.id).count()
            active_incidents = db.query(Incident).filter(
                Incident.zone_id == zone.id,
                Incident.status != IncidentStatus.RESOLVED,
            ).count()
            result.append({
                "zone_id": zone.id,
                "zone_name": zone.name,
                "zone_type": zone.zone_type.value,
                "risk_level": zone.risk_level,
                "worker_count": worker_count,
                "active_incidents": active_incidents,
                "coordinates": zone.coordinates,
            })
        return result

    # ------------------------------------------------------------------
    # Trend analytics
    # ------------------------------------------------------------------

    def get_ppe_compliance_trend(self, db: Session, days: int = 7) -> dict:
        data = []
        total = 0.0
        count = 0
        for i in range(days - 1, -1, -1):
            day_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=i)
            day_end   = day_start + timedelta(days=1)
            avg = db.query(func.avg(PPEEvent.compliance_percentage)).filter(
                PPEEvent.timestamp >= day_start,
                PPEEvent.timestamp < day_end,
            ).scalar()
            value = round(float(avg), 1) if avg is not None else None
            data.append({"date": day_start.strftime("%Y-%m-%d"), "value": value})
            if value is not None:
                total += value
                count += 1
        return {
            "days": days,
            "data": data,
            "average": round(total / max(count, 1), 1),
        }

    def get_fatigue_trend(self, db: Session, days: int = 7) -> dict:
        data = []
        total = 0.0
        count = 0
        for i in range(days - 1, -1, -1):
            day_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=i)
            day_end   = day_start + timedelta(days=1)
            avg = db.query(func.avg(FatigueEvent.fatigue_score)).filter(
                FatigueEvent.timestamp >= day_start,
                FatigueEvent.timestamp < day_end,
            ).scalar()
            value = round(float(avg), 1) if avg is not None else None
            data.append({"date": day_start.strftime("%Y-%m-%d"), "value": value})
            if value is not None:
                total += value
                count += 1
        return {
            "days": days,
            "data": data,
            "average": round(total / max(count, 1), 1),
        }

    # ------------------------------------------------------------------
    # Incident breakdown
    # ------------------------------------------------------------------

    def get_incident_breakdown(self, db: Session) -> dict:
        incidents = db.query(Incident).all()
        by_severity = defaultdict(int)
        by_type = defaultdict(int)
        by_status = defaultdict(int)
        for inc in incidents:
            by_severity[inc.severity.value] += 1
            by_type[inc.incident_type] += 1
            by_status[inc.status.value] += 1
        return {
            "by_severity": dict(by_severity),
            "by_type": dict(by_type),
            "by_status": dict(by_status),
            "total": len(incidents),
        }

    # ------------------------------------------------------------------
    # Top violations
    # ------------------------------------------------------------------

    def get_top_violations(self, db: Session, limit: int = 5) -> list:
        from sqlalchemy import text
        cutoff = datetime.utcnow() - timedelta(days=30)
        events = db.query(PPEEvent).filter(PPEEvent.timestamp >= cutoff).all()
        counts: dict = defaultdict(int)
        total_events = len(events)
        for event in events:
            for v in (event.violations or []):
                counts[v] += 1
        sorted_violations = sorted(counts.items(), key=lambda x: x[1], reverse=True)[:limit]
        return [
            {
                "violation_type": vtype,
                "count": cnt,
                "percentage": round(cnt / max(total_events, 1) * 100, 1),
            }
            for vtype, cnt in sorted_violations
        ]

    # ------------------------------------------------------------------
    # AI-generated insights
    # ------------------------------------------------------------------

    def generate_insights(self, db: Session) -> list:
        insights = []
        kpis = self.get_dashboard_kpis(db)

        if kpis["critical_risk_count"] > 0:
            insights.append({
                "level": "CRITICAL",
                "message": f"{kpis['critical_risk_count']} worker(s) are in CRITICAL risk zone — immediate intervention required.",
                "affected": "Workers",
            })
        if kpis["avg_ppe_compliance"] < 80:
            insights.append({
                "level": "WARNING",
                "message": f"Average PPE compliance has dropped to {kpis['avg_ppe_compliance']}%. Schedule plant-wide PPE audit.",
                "affected": "All departments",
            })
        if kpis["avg_fatigue_score"] > 60:
            insights.append({
                "level": "WARNING",
                "message": f"Average fatigue score is {kpis['avg_fatigue_score']}/100. Consider adjusting shift rotations.",
                "affected": "Shift management",
            })
        if kpis["open_incidents"] > 5:
            insights.append({
                "level": "WARNING",
                "message": f"{kpis['open_incidents']} open incidents pending resolution. Review assignment status.",
                "affected": "Safety officers",
            })

        top_v = self.get_top_violations(db, limit=1)
        if top_v:
            insights.append({
                "level": "INFO",
                "message": f"Top PPE violation: '{top_v[0]['violation_type']}' — {top_v[0]['percentage']}% of events in last 30 days.",
                "affected": "PPE compliance",
            })

        if not insights:
            insights.append({
                "level": "INFO",
                "message": "All safety parameters are within acceptable range. Continue routine monitoring.",
                "affected": None,
            })

        return insights
