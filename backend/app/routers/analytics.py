"""Analytics router: KPIs, trends, zone heatmap, insights."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.agents.analytics_agent import AnalyticsAgent

router = APIRouter(prefix="/analytics", tags=["Analytics"])
analytics = AnalyticsAgent()


@router.get("/dashboard")
def dashboard_kpis(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.get_dashboard_kpis(db)


@router.get("/ppe-trend")
def ppe_trend(days: int = Query(7, ge=1, le=30), db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.get_ppe_compliance_trend(db, days)


@router.get("/fatigue-trend")
def fatigue_trend(days: int = Query(7, ge=1, le=30), db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.get_fatigue_trend(db, days)


@router.get("/zone-heatmap")
def zone_heatmap(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return {"zones": analytics.get_zone_risk_heatmap(db)}


@router.get("/incidents")
def incident_breakdown(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return analytics.get_incident_breakdown(db)


@router.get("/top-violations")
def top_violations(limit: int = Query(5, ge=1, le=20), db: Session = Depends(get_db), _=Depends(get_current_user)):
    return {"violations": analytics.get_top_violations(db, limit)}


@router.get("/insights")
def insights(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return {"insights": analytics.generate_insights(db), "generated_at": __import__("datetime").datetime.utcnow().isoformat()}
