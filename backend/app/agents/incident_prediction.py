"""Agent 7 — IncidentPredictionAgent: XGBoost-based incident probability prediction."""
import os
import pickle
import logging
from typing import Optional

import numpy as np

logger = logging.getLogger("safeguard.incident_prediction")

MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "models", "incident_predictor.pkl"
)

FEATURE_NAMES = [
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


class IncidentPredictionAgent:

    def __init__(self):
        self._model = None
        self._model_loaded = False
        self._load_model()

    def _load_model(self):
        path = os.path.abspath(MODEL_PATH)
        if os.path.exists(path):
            try:
                with open(path, "rb") as f:
                    self._model = pickle.load(f)
                self._model_loaded = True
                logger.info("Incident prediction model loaded from %s", path)
            except Exception as exc:
                logger.warning("Failed to load ML model: %s — using fallback heuristic", exc)
        else:
            logger.warning("ML model not found at %s — using fallback heuristic", path)

    def predict_incident_probability(self, worker_id: int, features: dict) -> dict:
        """
        Returns probability (0-1), risk_category, and contributing factors.
        Falls back to a heuristic if the model is not trained yet.
        """
        # Apply the same feature engineering as train.py
        engineered = self._engineer_features(features)
        extended_names = FEATURE_NAMES + ["ppe_risk", "fatigue_proxy", "high_exposure", "zone_ppe_risk"]
        feature_vector = [engineered.get(f, 0.0) for f in extended_names]

        if self._model_loaded and self._model is not None:
            import pandas as pd
            X = pd.DataFrame([{n: engineered.get(n, 0.0) for n in extended_names}])
            prob = float(self._model.predict_proba(X)[0][1])
            importance = self._get_feature_importance(feature_vector)
        else:
            prob, importance = self._heuristic_predict(features)

        risk_category = self._prob_to_category(prob)
        contributing = self._top_contributing_factors(importance, features)

        return {
            "worker_id": worker_id,
            "incident_probability": round(prob, 4),
            "risk_category": risk_category,
            "contributing_factors": contributing,
            "model_used": "xgboost" if self._model_loaded else "heuristic_fallback",
            "feature_importance": importance,
        }

    def _prob_to_category(self, prob: float) -> str:
        if prob < 0.15:
            return "SAFE"
        elif prob < 0.35:
            return "LOW"
        elif prob < 0.60:
            return "MEDIUM"
        elif prob < 0.80:
            return "HIGH"
        return "CRITICAL"

    def _heuristic_predict(self, features: dict) -> tuple:
        """Simple rule-based fallback when model is not available."""
        ppe = features.get("ppe_compliance", 100) / 100.0
        fatigue = features.get("work_duration_minutes", 0) / 480.0
        behavior = features.get("unsafe_behavior_count", 0) / 5.0
        env = features.get("environmental_risk", 0) / 100.0
        prior = features.get("previous_incidents", 0) / 5.0

        prob = min(1.0, (
            (1 - ppe) * 0.30 +
            fatigue   * 0.20 +
            behavior  * 0.20 +
            env       * 0.20 +
            prior     * 0.10
        ))

        importance = {
            "ppe_compliance": round((1 - ppe) * 0.30, 4),
            "work_duration_minutes": round(fatigue * 0.20, 4),
            "unsafe_behavior_count": round(behavior * 0.20, 4),
            "environmental_risk": round(env * 0.20, 4),
            "previous_incidents": round(prior * 0.10, 4),
        }
        return prob, importance

    def _engineer_features(self, features: dict) -> dict:
        f = dict(features)
        f["ppe_risk"]      = 100.0 - f.get("ppe_compliance", 100)
        f["fatigue_proxy"] = f.get("work_duration_minutes", 0) / max(f.get("break_count", 1) * 60, 1)
        f["high_exposure"] = int(f.get("work_duration_minutes", 0) > 480)
        f["zone_ppe_risk"] = f["ppe_risk"] * f.get("zone_risk", 0) / 100.0
        return f

    def _get_feature_importance(self, feature_vector: list) -> dict:
        if self._model_loaded:
            try:
                importance = self._model.feature_importances_
                extended = FEATURE_NAMES + ["ppe_risk", "fatigue_proxy", "high_exposure", "zone_ppe_risk"]
                return {extended[i]: round(float(importance[i]), 4) for i in range(len(extended))}
            except Exception:
                pass
        return {}

    def _top_contributing_factors(self, importance: dict, features: dict) -> list:
        factors = []
        if features.get("ppe_compliance", 100) < 70:
            factors.append("Low PPE compliance significantly increases incident probability")
        if features.get("work_duration_minutes", 0) > 480:
            factors.append("Extended shift duration (>8h) elevates risk")
        if features.get("unsafe_behavior_count", 0) > 2:
            factors.append("Multiple unsafe behavior events detected this shift")
        if features.get("environmental_risk", 0) > 60:
            factors.append("High environmental hazard in current zone")
        if features.get("previous_incidents", 0) > 1:
            factors.append(f"{features['previous_incidents']} prior incidents increase baseline risk")
        return factors if factors else ["No dominant risk factors identified"]
