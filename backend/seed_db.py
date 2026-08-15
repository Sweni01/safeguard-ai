"""
Database seeder.
Run as:   python seed_db.py          (from backend/)
Import:   from seed_db import seed   (from other modules)
"""
import sys
import os
import logging

# Ensure 'backend/' is on the path so `app` package resolves correctly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger("safeguard.seed")


def seed():
    from app.database import create_tables, SessionLocal
    from app.models.user import User, UserRole
    from app.core.security import hash_password
    from app.simulation.demo_data import create_zones, create_workers, create_historical_events

    logger.info("Creating database tables...")
    create_tables()

    db = SessionLocal()
    try:
        # ---------------------------------------------------------------
        # Default users
        # ---------------------------------------------------------------
        default_users = [
            {"username": "admin",      "email": "admin@safeguard.ai",      "password": "admin123",      "role": UserRole.ADMIN},
            {"username": "officer",    "email": "officer@safeguard.ai",    "password": "officer123",    "role": UserRole.SAFETY_OFFICER},
            {"username": "supervisor", "email": "supervisor@safeguard.ai", "password": "supervisor123", "role": UserRole.SUPERVISOR},
        ]
        for u in default_users:
            if not db.query(User).filter(User.username == u["username"]).first():
                db.add(User(
                    username=u["username"],
                    email=u["email"],
                    hashed_password=hash_password(u["password"]),
                    role=u["role"],
                    is_active=True,
                ))
        db.commit()
        logger.info("Default users created (admin / officer / supervisor)")

        # ---------------------------------------------------------------
        # Zones
        # ---------------------------------------------------------------
        zones = create_zones(db)
        logger.info(f"Created {len(zones)} zones")

        # ---------------------------------------------------------------
        # Workers (50+)
        # ---------------------------------------------------------------
        workers = create_workers(db, zones)
        logger.info(f"Created {len(workers)} workers")

        # ---------------------------------------------------------------
        # Historical events (7 days)
        # ---------------------------------------------------------------
        create_historical_events(db, workers, zones)
        logger.info("Historical events generated (7-day window)")

        # ---------------------------------------------------------------
        # Train ML model if not already trained
        # ---------------------------------------------------------------
        model_path = os.path.join(os.path.dirname(__file__), "models", "incident_predictor.pkl")
        if not os.path.exists(model_path):
            logger.info("Training XGBoost incident predictor (first run)...")
            try:
                from app.ml.train import train
                train()
                logger.info("ML model trained and saved")
            except Exception as exc:
                logger.warning(f"ML training skipped: {exc}. Heuristic fallback will be used.")
        else:
            logger.info("ML model already exists — skipping training")

        logger.info("✅ Seeding complete.")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
