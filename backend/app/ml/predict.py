"""
Inference module for the incident prediction model.
"""
import os
import pickle
import numpy as np
import pandas as pd
import logging

logger = logging.getLogger("safeguard.ml.predict")

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "models", "incident_predictor.pkl")

FEATURE_COLS = [
    "ppe_compliance",
    "work_duration_minutes",
    "break_count",
    "activity_level",
    "unsafe_behavior_count",
    "restricted_zone_events",
    "environmental_risk",
    "exposure_duration",
    "previous_incidents",
    "shift_encoded",
    "zone_risk",
]


def _load_model():
    path = os.path.abspath(MODEL_PATH)
    if os.path.exists(path):
        with open(path, "rb") as f:
            return pickle.load(f)
    return None


def _engineer_features(features: dict) -> dict:
    f = features.copy()
    f["ppe_risk"]      = 100.0 - f.get("ppe_compliance", 100)
    f["fatigue_proxy"] = f.get("work_duration_minutes", 0) / max(f.get("break_count", 1) * 60, 1)
    f["high_exposure"] = int(f.get("work_duration_minutes", 0) > 480)
    f["zone_ppe_risk"] = f["ppe_risk"] * f.get("zone_risk", 0) / 100.0
    return f


def predict(features: dict) -> dict:
    """
    features: dict matching FEATURE_COLS keys.
    Returns: {"probability": float, "incident_likely": bool, "model": str}
    """
    model = _load_model()
    if model is None:
        # Heuristic fallback
        ppe_risk = (100 - features.get("ppe_compliance", 100)) / 100.0
        p = min(1.0, (
            ppe_risk * 0.35 +
            features.get("work_duration_minutes", 0) / 780 * 0.20 +
            features.get("environmental_risk", 0) / 100 * 0.25 +
            features.get("previous_incidents", 0) / 5 * 0.20
        ))
        return {"probability": round(p, 4), "incident_likely": p > 0.5, "model": "heuristic"}

    engineered = _engineer_features(features)
    extra_cols = ["ppe_risk", "fatigue_proxy", "high_exposure", "zone_ppe_risk"]
    all_cols = FEATURE_COLS + extra_cols
    row = {col: engineered.get(col, 0.0) for col in all_cols}
    X = pd.DataFrame([row])
    prob = float(model.predict_proba(X)[0][1])
    return {"probability": round(prob, 4), "incident_likely": prob > 0.5, "model": "xgboost"}
