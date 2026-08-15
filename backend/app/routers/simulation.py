"""Simulation router: run demo scenarios."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import get_current_user
from app.simulation.scenarios import run_scenario, SCENARIO_LIST

router = APIRouter(prefix="/simulation", tags=["Simulation"])


@router.get("/scenarios")
def list_scenarios(_=Depends(get_current_user)):
    return {"scenarios": SCENARIO_LIST}


@router.post("/run-scenario/{scenario_id}")
def run_demo_scenario(
    scenario_id: str,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    try:
        result = run_scenario(scenario_id, db)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Scenario error: {exc}")
    return result
