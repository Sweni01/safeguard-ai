# 🛡️ SAFEGUARD AI

### *Smart Worker Safety & Fatigue Risk Detection System*

> **"See Risk. Predict Danger. Protect Workers."**
>
> An agentic AI platform purpose-built for the heavy-industry corridor of Ankleshwar–Bharuch, Gujarat — where chemical, pharmaceutical, and manufacturing plants operate around the clock and where worker safety cannot wait for a human to notice a problem first.

---

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-2.0-FF6600?style=flat-square&logo=xgboost&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## Table of Contents

1. [The Problem](#the-problem)
2. [Our Solution](#our-solution)
3. [Key Innovations](#key-innovations)
4. [Architecture Overview](#architecture-overview)
5. [The 10 AI Agents](#the-10-ai-agents)
6. [Machine Learning Pipeline](#machine-learning-pipeline)
7. [Computer Vision Pipeline](#computer-vision-pipeline)
8. [Database Schema](#database-schema)
9. [API Reference](#api-reference)
10. [Risk Score Formula](#risk-score-formula)
11. [Demo Scenarios](#demo-scenarios)
12. [Hackathon Demo Walkthrough](#hackathon-demo-walkthrough)
13. [Installation & Setup](#installation--setup)
14. [Environment Variables](#environment-variables)
15. [Role-Based Access Control](#role-based-access-control)
16. [Bilingual Support](#bilingual-support)
17. [Privacy & Responsible AI](#privacy--responsible-ai)
18. [Limitations](#limitations)
19. [Future Scope](#future-scope)
20. [Contributing](#contributing)
21. [License](#license)
22. [Team & Acknowledgements](#team--acknowledgements)

---

## The Problem

The Ankleshwar–Bharuch industrial belt in Gujarat is one of India's densest concentrations of chemical and pharmaceutical manufacturing. Hundreds of plants operate 24/7 across multiple shifts. The reality on the ground is sobering:

- **Fatigue-related incidents** spike on night shifts and extended 10–12-hour rotations, yet shift managers have no real-time visibility into worker fatigue state.
- **PPE non-compliance** is the single largest precursor to occupational injury — a helmet not worn, goggles skipped, gloves forgotten. Manual supervisor spot-checks catch only a fraction of violations.
- **Environmental hazards** — gas leaks, elevated temperatures, poor air quality — develop gradually. By the time a sensor alarm sounds, workers may already be exposed.
- **Unsafe behaviors** (running in production areas, entering restricted zones, bypassing safety barriers) are sporadic, hard to document, and often go unreported until an incident occurs.
- **Language barriers** between safety documentation (English) and the Gujarati-speaking workforce mean critical warnings are sometimes misunderstood or ignored.

> **The cost:** India records over 48,000 factory accidents per year (MoLE data), with chemical and pharmaceutical sectors disproportionately represented. The human cost — injury, disability, loss of life — is compounded by regulatory penalties, production shutdowns, and reputational damage.

No existing affordable solution offers **real-time, multi-signal, AI-driven risk fusion** tailored to this context.

---

## Our Solution

**SAFEGUARD AI** is a full-stack, agentic safety intelligence platform that continuously monitors workers, predicts dangerous conditions before incidents occur, and delivers actionable bilingual alerts — in English and Gujarati.

The platform fuses **five independent safety signals** — PPE compliance, fatigue state, unsafe behavior, environmental hazard, and shift exposure — through a **10-agent AI pipeline** that runs autonomously, explains every risk score in plain language, and escalates alerts through a configurable chain of command.

**It turns reactive safety management into proactive risk prevention.**

---

## Key Innovations

- **10 specialized AI agents** — each agent owns a narrow, well-defined role; the `RiskFusionAgent` combines their outputs into a single interpretable score with a full breakdown and "why is this worker at risk?" explanation.
- **Explainable risk scores** — every risk score ships with a human-readable `explanation` field listing the exact contributing factors (e.g., "PPE non-compliance detected (40% risk from missing equipment)"), not just a number.
- **Weighted, configurable risk formula** — the five risk weight coefficients are exposed as environment variables, allowing safety engineers to re-tune the model without code changes.
- **XGBoost incident predictor** — trained on 2,000 synthetic shift records with feature engineering (derived fatigue proxy, zone×PPE interaction term), with an honest synthetic-data disclaimer and a heuristic fallback when the model is not yet trained.
- **7 scripted, reproducible demo scenarios** — from "all safe" to "simultaneous fire + critical fatigue + multiple PPE violations", each scenario executes the full agent pipeline end-to-end and produces a structured event log.
- **Bilingual alerts (EN + gu)** — `AlertEscalationAgent` stores both an English and a Gujarati message for every alert type, with a configurable four-level escalation chain (worker → supervisor → safety officer → emergency).
- **WebSocket live dashboard** — a `ConnectionManager` broadcasts KPI heartbeats every 5 seconds over `/ws/live-updates`, so the React dashboard updates without polling.
- **Zone-aware behavior escalation** — `UnsafeBehaviorAgent` automatically upgrades WARNING-severity behaviors to HIGH when the worker is in a `HAZARDOUS`-type zone.
- **Simulation mode** — the entire system runs end-to-end with zero physical hardware via the CV simulation pipeline (`cv/pipeline.py`), making it fully demonstrable in any environment.
- **10 frontend pages + 35+ components** — a production-quality React/TypeScript dashboard with Recharts analytics, a live safety map, worker profiles, and a scenario runner.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      DATA INGESTION LAYER                       │
│                                                                 │
│   📷 Camera Feeds     🌡️ IoT Sensors      👷 Shift Records      │
│   (RTSP / simulated)  (Gas, Temp, AQI)   (Duration, Breaks)    │
└────────────────┬───────────────────┬───────────────────────────┘
                 │                   │
                 ▼                   ▼
┌────────────────────────────────────────────────────────────────┐
│                     COMPUTER VISION PIPELINE                   │
│              cv/pipeline.py  (OpenCV + YOLO interface)         │
│     analyze_frame() → ppe_data    analyze_behavior() → event   │
└──────────┬─────────────────────────────────────────┬──────────┘
           │                                         │
           ▼                                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      10-AGENT AI PIPELINE                       │
│                                                                 │
│  Agent 1: WorkerMonitorAgent    — Location & status tracking    │
│  Agent 2: PPEComplianceAgent    — Weighted PPE scoring          │
│  Agent 3: FatigueRiskAgent      — Shift-duration heuristic      │
│  Agent 4: UnsafeBehaviorAgent   — CV behavior classification    │
│  Agent 5: HazardDetectionAgent  — Environmental sensor fusion   │
│  Agent 6: RiskFusionAgent       — Multi-signal risk fusion  ◄── │
│  Agent 7: IncidentPredictionAgent — XGBoost ML classifier       │
│  Agent 8: AlertEscalationAgent  — Bilingual alert dispatch      │
│  Agent 9: RecommendationAgent   — EN+GU action recommendations  │
│  Agent 10: AnalyticsAgent       — KPIs, trends, insights        │
└──────────┬──────────────────────────────────────────┬──────────┘
           │                                          │
           ▼                                          ▼
┌─────────────────────┐              ┌────────────────────────────┐
│   SQLite Database   │              │   FastAPI REST + WebSocket  │
│   12 ORM models     │◄────────────►│   8 routers, JWT auth       │
│   (SQLAlchemy sync) │              │   /ws/live-updates          │
└─────────────────────┘              └────────────────────────────┘
                                                   │
                                                   ▼
                                    ┌──────────────────────────────┐
                                    │  React 18 + TypeScript       │
                                    │  Vite · Tailwind CSS         │
                                    │  Recharts · Zustand          │
                                    │  React Query · Axios         │
                                    │                              │
                                    │  10 pages · 35+ components   │
                                    │  Live dashboard · Safety map │
                                    │  Analytics · Scenario runner │
                                    └──────────────────────────────┘
```

---

## The 10 AI Agents

| # | Agent | Role | Key Output |
|---|-------|------|------------|
| 1 | **WorkerMonitorAgent** | Tracks worker location, status (`ACTIVE` / `BREAK` / `OFFLINE`), and shift start times. Assigns unique W-XXX identifiers. | Worker status dict with current zone, risk score, and fatigue score |
| 2 | **PPEComplianceAgent** | Analyses CV frame data for 6 PPE items (helmet, vest, gloves, goggles, shoes, mask) with weighted scoring. Each item carries a configurable criticality weight (helmet 1.5×, mask 1.3×, goggles 1.2×). | `compliance_percentage`, `violations` list, `confidence` score |
| 3 | **FatigueRiskAgent** | Heuristic fatigue model: duration score (0–60 pts, linear up to 12 h) minus break bonus (5 pts/break, max 3) multiplied by activity level (low 0.8×, medium 1.0×, high 1.3×). Generates contributing factor list and mandatory-rest recommendation. | `fatigue_score` (0–100), `risk_level`, `recommendation` |
| 4 | **UnsafeBehaviorAgent** | Classifies CV-detected behaviors with per-type severity and recommended action. Escalates WARNING→HIGH automatically in HAZARDOUS zones. Aggregate score uses max×0.6 + avg×0.4 blend for stability. | `BehaviorEvent` with severity, confidence, recommended action |
| 5 | **HazardDetectionAgent** | Processes environmental sensor readings (temperature, humidity, gas ppm, AQI, smoke/fire flags). Rule-based thresholds: fire → 100, smoke → 80, gas ≥200ppm → 90, temp ≥60°C → 85. Persists individual `SensorReading` rows per metric. | `EnvironmentalEvent` with `risk_level`, anomaly flags |
| 6 | **RiskFusionAgent** | Fuses outputs from agents 2–5 through the configurable weighted formula. Attaches a structured `explanation` JSON with per-signal breakdown, weights used, incident penalty, and human-readable contributing factors. Updates `Worker.current_risk_score` live. | `RiskScore` record with `total_score`, `risk_level`, full `explanation` |
| 7 | **IncidentPredictionAgent** | XGBoost classifier (200 estimators, max_depth 5) that predicts next-shift incident probability from 11 raw features + 4 engineered features. Gracefully falls back to a rule-based heuristic if the model file is not present. | `incident_probability` (0–1), `risk_category`, top contributing factors |
| 8 | **AlertEscalationAgent** | Creates bilingual `Alert` records (English + Gujarati) for 10 alert types and routes them through a four-level escalation chain: INFO → worker, WARNING → supervisor, HIGH → safety_officer, CRITICAL → emergency. | `Alert` with `alert_id`, bilingual messages, `escalated_to` |
| 9 | **RecommendationAgent** | Template-driven bilingual recommendation engine covering PPE, Fatigue, Behavior, and Environmental risk categories at LOW/MEDIUM/HIGH/CRITICAL levels. Each template is dual-language (EN + gu) with a priority tag. | `Recommendation` records with `recommendation_en`, `recommendation_gu`, `priority` |
| 10 | **AnalyticsAgent** | Computes live dashboard KPIs (worker counts, risk distribution, PPE compliance avg, fatigue avg), 7-day trends, zone heatmap data, incident breakdown by severity/type/status, top PPE violations, and rule-based AI insights. Pushed via WebSocket every 5 s. | KPI dict, trend arrays, insights list |

---

## Machine Learning Pipeline

### Dataset

| Property | Value |
|----------|-------|
| Generator | `backend/app/ml/generate_dataset.py` |
| Records | 2,000 synthetic worker-shift records |
| Positive class rate | ~20% (`incident_occurred = 1`) |
| Departments | Chemical Processing, Pharmaceutical, Manufacturing, Quality Control, Maintenance |
| Shifts | Day (0), Evening (1), Night (2) |
| Random seed | 42 (fully reproducible) |

The synthetic generator applies realistic statistical distributions: PPE compliance follows a bimodal distribution (85% of workers draw from N(90, 8), 15% from N(55, 15)), work durations are clipped normal N(480, 90) minutes, and night-shift workers receive a higher baseline fatigue probability.

### Model

| Property | Value |
|----------|-------|
| Algorithm | `XGBClassifier` (xgboost 2.0.3) |
| Estimators | 200 |
| Max depth | 5 |
| Learning rate | 0.08 |
| Subsample / colsample | 0.8 / 0.8 |
| Class imbalance | `scale_pos_weight` computed from train-set ratio |
| Train/test split | 80 / 20, stratified |
| Saved artifact | `backend/models/incident_predictor.pkl` |
| Fallback | Rule-based heuristic (identical feature weights) when model file is absent |

### Input Features (11 raw + 4 engineered)

| Feature | Type | Description |
|---------|------|-------------|
| `ppe_compliance` | float | PPE compliance percentage (0–100) |
| `work_duration_minutes` | int | Total minutes worked this shift |
| `break_count` | int | Number of breaks taken |
| `activity_level` | float | Physical activity intensity (0–1) |
| `unsafe_behavior_count` | int | Count of unsafe behavior events |
| `restricted_zone_events` | int | Count of restricted-zone entries |
| `environmental_risk` | float | Zone environmental risk score (0–100) |
| `exposure_duration` | int | Mirrors work duration (minutes) |
| `previous_incidents` | int | Worker's recent incident history |
| `shift_encoded` | int | Shift type: Day=0, Evening=1, Night=2 |
| `zone_risk` | float | Baseline zone risk level |
| `ppe_risk` *(engineered)* | float | `100 - ppe_compliance` |
| `fatigue_proxy` *(engineered)* | float | `work_duration / (break_count × 60)` |
| `high_exposure` *(engineered)* | int | Binary: shift > 8 hours |
| `zone_ppe_risk` *(engineered)* | float | `ppe_risk × zone_risk / 100` (interaction term) |

> ⚠️ **Honest disclaimer:** All metrics reported during training are based entirely on **synthetic data generated by a deterministic statistical model**. They demonstrate that the architecture and pipeline are correctly implemented, but they carry **no claim of real-world predictive validity**. The system is designed to be retrained on actual industrial incident records — the pipeline, feature schema, and inference code are production-ready for that transition.

---

## Computer Vision Pipeline

The CV pipeline (`backend/app/cv/pipeline.py`) runs in **simulation mode** — it generates statistically realistic analysis results without requiring physical cameras or GPU hardware.

### How It Works

```
Real deployment (future):          Demo / hackathon mode:
─────────────────────────          ──────────────────────
RTSP camera stream                 cv/pipeline.analyze_frame()
       │                                    │
       ▼                                    ▼
YOLO object detection          Probabilistic PPE sampling
(helmet, vest, gloves…)        (per-item missing rates,
       │                        multiplier-configurable)
       ▼                                    │
Pose estimation                             ▼
(fall detection, lifting)      PPEComplianceAgent.analyze_ppe()
       │                                    │
       ▼                                    ▼
Behavior classification        Weighted compliance score
(zone boundary, running…)      + violations list
```

### Simulated Frame Analysis (`analyze_frame`)

Each simulated frame applies **item-specific missing rates** calibrated to industrial norms:

| PPE Item | Base Missing Rate |
|----------|------------------|
| Helmet | 8% |
| Vest | 6% |
| Gloves | 12% |
| Goggles | 15% |
| Safety Shoes | 4% |
| Mask | 10% |

A `missing_rate_multiplier` parameter allows scenarios to dial up violation frequency for high-stress scenario testing.

### Simulated Behavior Analysis (`analyze_behavior`)

Behavior events are sampled from a calibrated probability distribution:

| Behavior | Severity | Probability |
|----------|----------|-------------|
| Normal Walking | INFO | 70% |
| Running | WARNING | 10% |
| Restricted Zone Entry | HIGH | 8% |
| Near Miss | HIGH | 6% |
| Fall Detected | CRITICAL | 3% |
| Unauthorized Equipment | WARNING | 3% |

Additional behaviors tracked by `UnsafeBehaviorAgent` (not in random simulation): `MISSING_LOCKOUT_TAGOUT`, `UNSAFE_LIFTING`, `BYPASSING_SAFETY_BARRIER`.

---

## Database Schema

All models use SQLAlchemy 2.0 ORM with synchronous sessions backed by SQLite (swap `DATABASE_URL` for PostgreSQL in production with zero code changes).

| Table | Key Fields | Purpose |
|-------|-----------|---------|
| `users` | `username`, `hashed_password`, `role` (ADMIN / SAFETY_OFFICER / SUPERVISOR) | Authentication and RBAC |
| `workers` | `worker_id` (W-XXX), `department`, `shift`, `current_zone_id`, `current_risk_score`, `current_fatigue_score`, `total_work_minutes` | Core worker entity |
| `zones` | `name`, `zone_type` (NORMAL / HAZARDOUS / RESTRICTED / EMERGENCY), `risk_level`, `coordinates` (JSON), `is_active` | Plant zone map |
| `ppe_events` | `worker_id`, `helmet`, `vest`, `gloves`, `goggles`, `shoes`, `mask` (bool each), `compliance_percentage`, `violations` (JSON), `confidence` | Per-worker PPE check log |
| `fatigue_events` | `worker_id`, `fatigue_score`, `risk_level`, `work_duration_minutes`, `break_count`, `activity_level`, `contributing_factors` (JSON), `recommendation` | Fatigue assessment log |
| `behavior_events` | `worker_id`, `zone_id`, `event_type`, `severity`, `confidence`, `description`, `recommended_action` | CV behavior detection log |
| `environmental_events` | `zone_id`, `temperature`, `humidity`, `gas_level`, `smoke_detected`, `fire_detected`, `air_quality_index`, `risk_level` | Zone environmental log |
| `sensor_readings` | `zone_id`, `sensor_type`, `value`, `unit`, `is_anomaly` | Individual sensor data points |
| `risk_scores` | `worker_id`, `total_score`, `risk_level`, `ppe_score`, `fatigue_score`, `behavior_score`, `environmental_score`, `exposure_score`, `explanation` (JSON) | Fused risk record with full breakdown |
| `alerts` | `alert_id`, `worker_id`, `zone_id`, `alert_type`, `severity`, `message`, `message_gujarati`, `is_acknowledged`, `escalated_to` | Bilingual alert log with escalation |
| `incidents` | `incident_id`, `worker_id`, `zone_id`, `incident_type`, `severity`, `ai_confidence`, `risk_score`, `description`, `recommended_action`, `status`, `evidence_data` (JSON) | Incident lifecycle tracking |
| `recommendations` | `worker_id`, `incident_id`, `risk_type`, `recommendation_en`, `recommendation_gu`, `priority`, `is_acted_upon` | Bilingual action recommendations |

---

## API Reference

All endpoints (except `/auth/login`, `/health`, and `/`) require a valid JWT `Bearer` token in the `Authorization` header.

Interactive documentation is available at **`http://localhost:8000/docs`** (Swagger UI) and **`http://localhost:8000/redoc`**.

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/login` | Obtain a JWT access token (form-data: `username`, `password`) | None |
| `GET` | `/health` | Health check — returns app name, version, demo mode flag | None |

### Workers

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/workers/` | List all workers; filterable by `status`, `department`, `risk_min` | ✅ JWT |
| `GET` | `/workers/{id}` | Get a single worker record | ✅ JWT |
| `GET` | `/workers/{id}/risk-explanation` | Full risk score breakdown with contributing factors and recommendations | ✅ JWT |

### Incidents

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/incidents/` | List incidents; filterable by `severity`, `status`, `worker_id`; paginated | ✅ JWT |
| `GET` | `/incidents/{id}` | Get incident detail | ✅ JWT |
| `POST` | `/incidents/` | Manually create an incident | ✅ JWT |
| `POST` | `/incidents/{id}/acknowledge` | Acknowledge an open incident (assigns current user as officer) | ✅ JWT |
| `POST` | `/incidents/{id}/resolve` | Resolve an incident (stamps `resolved_at`) | ✅ JWT |

### Alerts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/alerts/` | List alerts; filterable by `severity`, `unacknowledged_only`, `worker_id` | ✅ JWT |
| `GET` | `/alerts/{id}` | Get alert detail including Gujarati message | ✅ JWT |
| `POST` | `/alerts/{id}/acknowledge` | Acknowledge an alert | ✅ JWT |

### Risk Engine

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/risk/calculate/{worker_id}` | Trigger a full risk recalculation via `RiskFusionAgent`; returns score, level, breakdown, and explanation | ✅ JWT |
| `GET` | `/risk/scores` | All workers with their current risk and fatigue scores | ✅ JWT |

### Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/analytics/dashboard` | Live KPI summary (worker counts, risk distribution, PPE compliance avg, incident count) | ✅ JWT |
| `GET` | `/analytics/ppe-trend` | Daily PPE compliance trend (1–30 days) | ✅ JWT |
| `GET` | `/analytics/fatigue-trend` | Daily fatigue score trend (1–30 days) | ✅ JWT |
| `GET` | `/analytics/zone-heatmap` | Per-zone risk level, worker count, and active incident count | ✅ JWT |
| `GET` | `/analytics/incidents` | Incident breakdown by severity, type, and status | ✅ JWT |
| `GET` | `/analytics/top-violations` | Top N PPE violation types by frequency (last 30 days) | ✅ JWT |
| `GET` | `/analytics/insights` | AI-generated plain-language safety insights | ✅ JWT |

### Zones

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/zones/` | List all active zones with type, risk level, and worker count | ✅ JWT |
| `GET` | `/zones/{id}/map-data` | Zone detail with current workers, active incidents, and latest environmental readings | ✅ JWT |

### Simulation

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/simulation/scenarios` | List all 7 available demo scenarios with names and severity levels | ✅ JWT |
| `POST` | `/simulation/run-scenario/{scenario_id}` | Execute a named scenario end-to-end through the full agent pipeline | ✅ JWT |

### WebSocket

| Endpoint | Description |
|----------|-------------|
| `WS /ws/live-updates` | Real-time KPI stream. Broadcasts `{"type": "kpi_update", "data": {...}}` every 5 seconds to all connected clients |

---

## Risk Score Formula

The `RiskFusionAgent` calls `calculate_risk_score()` in `core/risk_engine.py` to compute a unified **0–100 risk score** for each worker.

### Formula

```
Risk Score = (PPE_risk × W_ppe)
           + (fatigue_score × W_fatigue)
           + (behavior_score × W_behavior)
           + (environmental_score × W_environmental)
           + (exposure_risk × W_exposure)
           + (incident_penalty × 0.10)
```

Where:

```
PPE_risk          = 100 − ppe_compliance_pct        # inversion: 100% compliant → 0 risk

exposure_risk     = piecewise linear function of shift hours:
                    0–4 h   →  0–20 pts
                    4–8 h   →  20–60 pts
                    8–12 h  →  60–90 pts
                    >12 h   →  90–100 pts (capped)

incident_penalty  = min(20, recent_incident_count × 5)
```

### Default Weights (configurable via environment variables)

| Signal | Weight | Environment Variable |
|--------|--------|---------------------|
| PPE non-compliance | **0.25** | `PPE_WEIGHT` |
| Fatigue | **0.20** | `FATIGUE_WEIGHT` |
| Unsafe behavior | **0.20** | `BEHAVIOR_WEIGHT` |
| Environmental hazard | **0.25** | `ENVIRONMENTAL_WEIGHT` |
| Shift exposure | **0.10** | `EXPOSURE_WEIGHT` |

> Weights must sum to 1.0. Safety engineers can retune them — for example, increasing `ENVIRONMENTAL_WEIGHT` in a chemical zone cluster — without touching source code.

### Risk Level Thresholds

| Score Range | Level | Color |
|-------------|-------|-------|
| 0 – 24 | ✅ SAFE | `#22c55e` |
| 25 – 49 | 🟡 LOW | `#84cc16` |
| 50 – 69 | 🟠 MEDIUM | `#f59e0b` |
| 70 – 84 | 🔴 HIGH | `#ef4444` |
| 85 – 100 | 🟣 CRITICAL | `#7c3aed` |

---

## Demo Scenarios

Seven end-to-end scripted scenarios exercise the full agent pipeline. Each scenario can be executed via the frontend **Simulation** page or directly via `POST /simulation/run-scenario/{scenario_id}`.

| # | Scenario ID | Name | Description | Risk Level Triggered |
|---|-------------|------|-------------|----------------------|
| 1 | `scenario_normal_worker` | **Normal Worker** | 100% PPE compliance, 4-hour shift, 2 breaks, low activity. Establishes a clean baseline. | ✅ SAFE |
| 2 | `scenario_missing_helmet` | **Missing Helmet** | Helmet absent; all other PPE present. Single WARNING alert dispatched to supervisor. Incident created. | 🟡 LOW–MEDIUM |
| 3 | `scenario_missing_gloves_and_fatigue` | **Missing Gloves + Fatigue** | Gloves and mask missing. 9-hour shift with zero breaks and high activity (fatigue score ≈ 62). Compounded risk, dual alerts. | 🔴 HIGH |
| 4 | `scenario_restricted_zone_entry` | **Restricted Zone Entry** | CV detects unauthorized entry into restricted lab zone. HIGH alert dispatched to safety officer. Access-control incident opened. | 🔴 HIGH |
| 5 | `scenario_high_fatigue_ppe_violation` | **High Fatigue + PPE Violation** | 11-hour shift, no breaks, very high activity — critical fatigue. Three PPE items missing. Two simultaneous alerts (HIGH + CRITICAL). Stop-work order recommendation. | 🟣 CRITICAL |
| 6 | `scenario_smoke_fire` | **Smoke/Fire Emergency** | Sensor data: temp 95°C, gas 450ppm, smoke confirmed, fire confirmed. Environmental risk → 100. Mass alert to all zone workers. Full evacuation incident raised. | 🟣 CRITICAL |
| 7 | `scenario_multiple_workers` | **Multiple Workers Mixed Risk** | 6 workers profiled from SAFE to CRITICAL, demonstrating the full risk spectrum in a single run. Validates risk distribution across a real shift cross-section. | MIXED (SAFE → CRITICAL) |

---

## Hackathon Demo Walkthrough

This 10-step narrative maps directly to the project's intended evaluation flow:

**Step 1 — Login**
Navigate to `http://localhost:3000`. Log in with `admin / admin123`. The dashboard loads with live KPIs: total workers, risk distribution (SAFE / LOW / MEDIUM / HIGH / CRITICAL), average PPE compliance, and open incidents.

**Step 2 — Dashboard Overview**
The dashboard shows real-time KPI cards backed by `AnalyticsAgent.get_dashboard_kpis()`. The WebSocket connection (`/ws/live-updates`) is established — KPIs refresh every 5 seconds automatically.

**Step 3 — Workers List**
Navigate to the Workers page. Workers are sorted by descending risk score. Each row shows worker ID, department, current zone, risk score, fatigue score, and status badge. Click any worker to see their full risk explanation.

**Step 4 — Risk Explanation**
On a worker's profile page, the risk explanation panel shows the five-signal breakdown (PPE, fatigue, behavior, environmental, exposure), the weights applied, any incident penalty, and plain-language contributing factors — produced by `RiskFusionAgent.fuse_risk()`.

**Step 5 — Run Scenario: Critical Fatigue + PPE Violation**
Go to the Simulation page. Select scenario `scenario_high_fatigue_ppe_violation` and click **Run**. Watch the event log populate in real time: PPE check detects 3 violations, fatigue assessment returns CRITICAL, two alerts are dispatched, a CRITICAL incident is created, and a stop-work order recommendation is generated in both English and Gujarati.

**Step 6 — Alerts Page**
Navigate to Alerts. Two new unacknowledged alerts from the simulation are at the top. Open the HIGH alert to see the Gujarati translation: *"ઉચ્ચ થાક: કર્મચારીને તાત્કાલિક આરામ આવશ્યક છે."* Acknowledge the alert; the badge count on the dashboard decrements.

**Step 7 — Run Scenario: Smoke/Fire Emergency**
Back in Simulation, run `scenario_smoke_fire`. Sensor readings (temp 95°C, gas 450ppm, fire confirmed) propagate through `HazardDetectionAgent`, five simultaneous CRITICAL alerts fire for workers in the chemical zone, and an evacuation incident is logged.

**Step 8 — Safety Map**
Navigate to the Safety Map. The zone heatmap highlights the chemical processing zone in red (CRITICAL environmental risk). Click the zone to see its current worker count, active incidents, and the latest sensor readings from the fire scenario.

**Step 9 — Analytics**
Navigate to Analytics. The charts show PPE compliance trend (7-day), fatigue score trend, incident breakdown by severity, and top PPE violations. The AI insights panel has surfaced: *"N worker(s) are in CRITICAL risk zone — immediate intervention required."*

**Step 10 — Run Scenario: Multiple Workers**
Run `scenario_multiple_workers`. Six workers progress from SAFE through CRITICAL in a single batch, demonstrating the real-world risk distribution the platform would produce across a full shift. The risk scores board updates live.

---

## Installation & Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- Git

### Backend

```bash
# 1. Clone and enter the backend directory
git clone https://github.com/your-org/safeguard-ai.git
cd safeguard-ai/backend

# 2. Create a virtual environment (recommended)
python -m venv .venv
source .venv/bin/activate      # Linux / macOS
.venv\Scripts\activate         # Windows

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Seed the database AND train the XGBoost model (first run only)
#    Creates: safeguard.db  +  models/incident_predictor.pkl
python seed_db.py

# 5. Start the FastAPI server
python run.py
# → API running at http://localhost:8000
# → Swagger UI at http://localhost:8000/docs
```

### Frontend

```bash
# In a separate terminal
cd safeguard-ai/frontend

# Install Node dependencies
npm install

# Start the Vite dev server
npm run dev
# → App running at http://localhost:3000
```

### Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Administrator | `admin` | `admin123` |
| Safety Officer | `officer` | `officer123` |
| Supervisor | `supervisor` | `supervisor123` |

> ⚠️ **Change all passwords before any non-demo deployment.**

---

## Environment Variables

Create a `.env` file inside the `backend/` directory. All variables have safe defaults and the application runs without a `.env` file in demo mode.

```dotenv
# ── Security ──────────────────────────────────────────────────────────
# Replace with a secure random value in production:
#   python -c "import secrets; print(secrets.token_hex(32))"
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480

# ── Database ──────────────────────────────────────────────────────────
# SQLite (default — zero config):
DATABASE_URL=sqlite:///./safeguard.db
# PostgreSQL (production):
# DATABASE_URL=postgresql://user:password@host:5432/safeguard

# ── Application ───────────────────────────────────────────────────────
DEBUG=true
DEMO_MODE=true
APP_VERSION=1.0.0

# ── Risk Weights (must sum to 1.0) ────────────────────────────────────
PPE_WEIGHT=0.25
FATIGUE_WEIGHT=0.20
BEHAVIOR_WEIGHT=0.20
ENVIRONMENTAL_WEIGHT=0.25
EXPOSURE_WEIGHT=0.10

# ── Risk Level Thresholds ─────────────────────────────────────────────
RISK_SAFE_MAX=24
RISK_LOW_MAX=49
RISK_MEDIUM_MAX=69
RISK_HIGH_MAX=84

# ── ML ────────────────────────────────────────────────────────────────
MODEL_PATH=models/incident_predictor.pkl
```

---

## Role-Based Access Control

JWT tokens carry a `role` claim. The `get_current_user` dependency in `core/security.py` validates the token on every protected endpoint. Three roles are defined:

| Role | Permissions |
|------|------------|
| **ADMIN** | Full access to all endpoints. Can manage users, view all data, run simulations, and modify system configuration. |
| **SAFETY_OFFICER** | Can view all workers, incidents, and alerts. Can acknowledge and resolve incidents. Can run simulation scenarios. Can view all analytics. Cannot manage user accounts. |
| **SUPERVISOR** | Can view workers in their scope, view and acknowledge alerts. Read-only access to incidents and analytics. Cannot run simulations or manage users. |

> The current implementation validates authentication (JWT) on all protected endpoints. Fine-grained role-enforcement per endpoint is the highest-priority item on the immediate roadmap.

---

## Bilingual Support

SAFEGUARD AI delivers all safety-critical communications in both **English** and **Gujarati (gu)**, stored as separate fields on `Alert` and `Recommendation` records.

### Alert Example — Fire Detected

| Language | Message |
|----------|---------|
| English | `[CRITICAL] FIRE DETECTED — Evacuate zone immediately! — Zone: Chemical Processing` |
| ગુજરાતી | `આગ શોધાઈ: ઝોન ખાલી કરો! તાત્કાલિક ઈમરજન્સી.` |

### Recommendation Example — Critical Fatigue

| Language | Recommendation |
|----------|---------------|
| English | *"Critical fatigue. Worker must be relieved from duty. Medical assessment recommended."* |
| ગુજરાતી | *"ગંભીર થાક. કર્મચારીને ફરજમાંથી મુક્ત કરો. તબીબી મૂલ્યાંકન સૂચવ્યું."* |

### Supported Alert Types with Gujarati Translation

| Alert Type | ગુજરાતી |
|------------|---------|
| `PPE_VIOLATION` | PPE ઉલ્લંઘન: કર્મચારીએ જરૂરી સુરક્ષા સાધનો પહેર્યા નથી. |
| `HIGH_FATIGUE` | ઉચ્ચ થાક: કર્મચારીને તાત્કાલિક આરામ આવશ્યક છે. |
| `RESTRICTED_ZONE_ENTRY` | પ્રતિબંધિત ઝોન: કર્મચારી અધિકૃત વિસ્તારમાં પ્રવેશ્યો. |
| `ENVIRONMENTAL_HAZARD` | પર્યાવરણ જોખમ: ઝોનમાં ખતરનાક સ્થિતિ શોધાઈ. |
| `FIRE_DETECTED` | આગ શોધાઈ: ઝોન ખાલી કરો! તાત્કાલિક ઈમરજન્સી. |
| `GAS_LEAK` | ગેસ લીક: ઝોન ખાલી કરો અને વેન્ટિલેશન ચાલુ કરો. |
| `UNSAFE_BEHAVIOR` | અસુરક્ષિત વ્યવહાર: કર્મચારીનું અસુરક્ષિત કૃત્ય શોધાયું. |

---

## Privacy & Responsible AI

SAFEGUARD AI is designed with the following responsible AI principles:

- **Data minimisation:** The system records only safety-relevant data (PPE state, fatigue indicators, zone location, shift duration). No biometric identity data (facial recognition, voice) is used or stored in the current implementation.
- **Transparency:** Every risk score is accompanied by a full, human-readable `explanation` listing the contributing factors and the exact weights applied. No black-box outputs.
- **Worker dignity:** The system is a decision-support tool for safety officers and supervisors. It does not autonomously discipline, suspend, or penalise workers. All actions require a human to acknowledge and act.
- **Synthetic training data:** The XGBoost model is trained exclusively on synthetic data. All reported metrics (accuracy, recall, ROC-AUC) are benchmarks of the algorithm's learning capability on the synthetic distribution — not claims about real-world performance.
- **Consent and notification:** Any production deployment must comply with applicable Indian labour law (Factories Act 1948, amendments), PDPB/DPDP 2023 provisions on employee data, and plant-level collective agreements. Workers should be informed that AI-based safety monitoring is in use.
- **Human override:** Safety officers retain full authority to override, dismiss, or modify any AI-generated alert or recommendation.

---

## Limitations

We believe transparency about limitations is a mark of engineering maturity:

1. **Synthetic training data only.** The ML model has never seen a real industrial incident. Its predictions are directionally correct but not calibrated to any specific plant or hazard profile.
2. **SQLite in demo mode.** SQLite does not support concurrent writes at scale. A PostgreSQL backend is required for production multi-user deployments.
3. **No real camera integration.** The CV pipeline runs in simulation mode. A production system requires RTSP stream ingestion and a trained YOLO/Faster-RCNN model fine-tuned on industrial PPE data.
4. **Simplified RBAC.** Authentication is enforced on all endpoints, but role-based permission gates (e.g., blocking supervisors from the simulation API) are not yet implemented beyond the token claims.
5. **Fatigue model is heuristic.** The fatigue score uses a shift-duration + break count heuristic. It does not incorporate physiological signals (heart rate, EEG) or validated fatigue models (e.g., SAFTE, Three-Process).
6. **No mobile app.** The current frontend is web-only. A React Native or PWA companion for supervisors on the plant floor is a logical next step.
7. **No offline capability.** The dashboard requires an active backend connection. Edge-deployed offline operation is not supported.
8. **English-Gujarati only.** Other languages spoken in the region (Hindi, Marathi) are not yet supported.

---

## Future Scope

| Priority | Feature | Description |
|----------|---------|-------------|
| 🔴 High | **Real RTSP Camera Integration** | Connect OpenCV to live camera streams; plug in a pre-trained YOLO-PPE detection model |
| 🔴 High | **PostgreSQL + connection pooling** | Replace SQLite with production-grade database for concurrent multi-user deployments |
| 🔴 High | **Fine-grained RBAC** | Enforce role-based permission gates per endpoint, beyond JWT claim validation |
| 🟠 Medium | **Wearable IoT Integration** | Heart-rate, body temperature, and accelerometer data from smart wearables for physiological fatigue detection |
| 🟠 Medium | **Mobile App (React Native / PWA)** | Supervisor and worker companion app for real-time alerts and PPE check-in |
| 🟠 Medium | **Real Incident Training Data** | Retrain XGBoost (or gradient-boosted alternative) on anonymised historical incident records from partner plants |
| 🟠 Medium | **Federated Learning** | Train across multiple plants without centralising sensitive worker data |
| 🟡 Low | **Hindi / Marathi localisation** | Extend bilingual support to cover additional regional languages |
| 🟡 Low | **Shift Scheduling Recommendations** | Use risk trend data to suggest optimal shift rotation adjustments to reduce fatigue accumulation |
| 🟡 Low | **Regulatory Reporting Module** | Auto-generate Form 15 / Form 16 (Factories Act) incident reports from incident records |
| 🟡 Low | **Edge Deployment** | Package the backend as a Docker container deployable on an on-premise industrial PC for offline operation |

---

## Contributing

Contributions are welcome! This project was built under hackathon conditions; there is meaningful work to do at every layer.

```bash
# Fork the repository, then:
git clone https://github.com/your-fork/safeguard-ai.git
cd safeguard-ai

# Create a feature branch
git checkout -b feat/your-feature-name

# Make changes, then run backend tests (once test suite is added)
cd backend
python -m pytest

# Commit with a descriptive message
git commit -m "feat: add wearable heart-rate integration to FatigueRiskAgent"

# Push and open a Pull Request
git push origin feat/your-feature-name
```

### Development Conventions

- **Backend:** follow PEP 8; use `ruff` for linting; docstrings on all public methods.
- **Frontend:** ESLint + Prettier (config provided in `frontend/`); components in `PascalCase`; hooks in `camelCase` with `use` prefix.
- **Commit messages:** [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- **New AI agents:** must live in `backend/app/agents/`, have a docstring declaring agent number and role, and be exercised by at least one simulation scenario.

---

## License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2024 SAFEGUARD AI Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

---

## Team & Acknowledgements

**Built for:** Hackathon submission — AI for Industrial Safety  
**Region focus:** Ankleshwar–Bharuch Industrial Belt, Gujarat, India

**Acknowledgements:**
- [FastAPI](https://fastapi.tiangolo.com/) — the backbone of a clean, self-documenting REST API
- [XGBoost](https://xgboost.readthedocs.io/) — for the incident prediction classifier
- [scikit-learn](https://scikit-learn.org/) — train/test utilities and evaluation metrics
- [React](https://react.dev/) + [Vite](https://vitejs.dev/) — fast, modern frontend tooling
- [Recharts](https://recharts.org/) — composable charting for the analytics dashboard
- [Tailwind CSS](https://tailwindcss.com/) — utility-first styling
- [Zustand](https://zustand-demo.pmnd.rs/) — lightweight React state management
- [TanStack Query](https://tanstack.com/query) — server-state synchronisation
- The workers of Ankleshwar and Bharuch — whose safety is the only metric that truly matters

---

*SAFEGUARD AI — See Risk. Predict Danger. Protect Workers.*
