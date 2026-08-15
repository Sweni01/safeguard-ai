"""
SAFEGUARD AI — FastAPI application entry point.
"""
import json
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import auth, workers, incidents, alerts, analytics, simulation, risk, zones

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("safeguard")


# ---------------------------------------------------------------------------
# Startup / shutdown
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting SAFEGUARD AI backend (demo_mode=%s)", settings.DEMO_MODE)
    try:
        from seed_db import seed
        seed()
    except Exception as exc:
        logger.warning("Seed failed (may already be seeded): %s", exc)
    yield
    logger.info("SAFEGUARD AI backend shutting down")


# ---------------------------------------------------------------------------
# App instance
# ---------------------------------------------------------------------------

app = FastAPI(
    title="SAFEGUARD AI",
    description="Smart Worker Safety & Fatigue Risk Detection System",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

# CORS — allow all origins in dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------

app.include_router(auth.router)
app.include_router(workers.router)
app.include_router(incidents.router)
app.include_router(alerts.router)
app.include_router(analytics.router)
app.include_router(simulation.router)
app.include_router(risk.router)
app.include_router(zones.router)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/", tags=["Health"])
def root():
    return {"message": "SAFEGUARD AI API is running", "docs": "/docs"}


# ---------------------------------------------------------------------------
# WebSocket — real-time live updates
# ---------------------------------------------------------------------------

class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        self.active = [c for c in self.active if c is not ws]

    async def broadcast(self, message: dict):
        data = json.dumps(message)
        dead = []
        for ws in self.active:
            try:
                await ws.send_text(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


@app.websocket("/ws/live-updates")
async def live_updates(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Send a live heartbeat with current KPIs every 5 seconds
            await asyncio.sleep(5)
            try:
                from app.database import SessionLocal
                from app.agents.analytics_agent import AnalyticsAgent
                db = SessionLocal()
                kpis = AnalyticsAgent().get_dashboard_kpis(db)
                db.close()
                await websocket.send_text(json.dumps({"type": "kpi_update", "data": kpis}))
            except Exception as exc:
                logger.debug("WS KPI push error: %s", exc)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
