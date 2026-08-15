"""Agent 1 — WorkerMonitorAgent: tracks worker locations and status."""
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.worker import Worker, WorkerStatus


class WorkerMonitorAgent:

    def get_active_workers(self, db: Session) -> list:
        return db.query(Worker).filter(Worker.status == WorkerStatus.ACTIVE).all()

    def update_worker_location(self, db: Session, worker_id: int, zone_id: int) -> Worker:
        worker = db.query(Worker).filter(Worker.id == worker_id).first()
        if worker:
            worker.current_zone_id = zone_id
            db.commit()
            db.refresh(worker)
        return worker

    def assign_worker_id(self, db: Session) -> str:
        """Return next available W-XXX identifier."""
        last = db.query(Worker).order_by(Worker.id.desc()).first()
        if last:
            try:
                num = int(last.worker_id.split("-")[1]) + 1
            except (IndexError, ValueError):
                num = 101
        else:
            num = 101
        return f"W-{num}"

    def get_worker_status(self, db: Session, worker_id: int) -> dict:
        worker = db.query(Worker).filter(Worker.id == worker_id).first()
        if not worker:
            return {}
        return {
            "worker_id": worker.worker_id,
            "name": worker.name,
            "status": worker.status.value,
            "current_zone_id": worker.current_zone_id,
            "current_risk_score": worker.current_risk_score,
            "current_fatigue_score": worker.current_fatigue_score,
            "total_work_minutes": worker.total_work_minutes,
        }

    def update_worker_status(self, db: Session, worker_id: int, status: WorkerStatus) -> Worker:
        worker = db.query(Worker).filter(Worker.id == worker_id).first()
        if worker:
            worker.status = status
            db.commit()
            db.refresh(worker)
        return worker

    def start_shift(self, db: Session, worker_id: int) -> Worker:
        worker = db.query(Worker).filter(Worker.id == worker_id).first()
        if worker:
            worker.shift_start = datetime.utcnow()
            worker.status = WorkerStatus.ACTIVE
            worker.total_work_minutes = 0
            db.commit()
            db.refresh(worker)
        return worker
