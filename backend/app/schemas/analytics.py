from pydantic import BaseModel
from typing import List, Dict, Any, Optional


class DashboardKPI(BaseModel):
    total_workers: int
    active_workers: int
    critical_risk_count: int
    high_risk_count: int
    medium_risk_count: int
    safe_workers: int
    open_incidents: int
    unacknowledged_alerts: int
    avg_ppe_compliance: float
    avg_fatigue_score: float
    avg_risk_score: float


class ZoneRiskItem(BaseModel):
    zone_id: int
    zone_name: str
    zone_type: str
    risk_level: float
    worker_count: int
    active_incidents: int
    coordinates: Optional[Dict[str, Any]] = None


class ZoneHeatmap(BaseModel):
    zones: List[ZoneRiskItem]


class TrendPoint(BaseModel):
    date: str
    value: float


class PPEComplianceTrend(BaseModel):
    days: int
    data: List[TrendPoint]
    average: float


class FatigueTrend(BaseModel):
    days: int
    data: List[TrendPoint]
    average: float


class IncidentBreakdown(BaseModel):
    by_severity: Dict[str, int]
    by_type: Dict[str, int]
    by_status: Dict[str, int]
    total: int


class TopViolation(BaseModel):
    violation_type: str
    count: int
    percentage: float


class InsightItem(BaseModel):
    level: str  # INFO/WARNING/CRITICAL
    message: str
    affected: Optional[str] = None


class AnalyticsInsights(BaseModel):
    insights: List[InsightItem]
    generated_at: str
