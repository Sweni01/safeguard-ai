"""
Model evaluation utilities.
"""
import os
import pickle
import pandas as pd
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, classification_report, confusion_matrix,
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "models", "incident_predictor.pkl")
DATA_PATH  = os.path.join(os.path.dirname(__file__), "..", "..", "data", "training_data.csv")

FEATURE_COLS = [
    "ppe_compliance", "work_duration_minutes", "break_count", "activity_level",
    "unsafe_behavior_count", "restricted_zone_events", "environmental_risk",
    "exposure_duration", "previous_incidents", "shift_encoded", "zone_risk",
]


def evaluate(model_path: str = MODEL_PATH, data_path: str = DATA_PATH) -> dict:
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model not found: {model_path}. Run train.py first.")
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found: {data_path}. Run generate_dataset.py first.")

    with open(model_path, "rb") as f:
        model = pickle.load(f)

    df = pd.read_csv(data_path)
    df["ppe_risk"]      = 100.0 - df["ppe_compliance"]
    df["fatigue_proxy"] = df["work_duration_minutes"] / df["break_count"].clip(lower=1) / 60
    df["high_exposure"] = (df["work_duration_minutes"] > 480).astype(int)
    df["zone_ppe_risk"] = df["ppe_risk"] * df["zone_risk"] / 100.0

    extra_cols = ["ppe_risk", "fatigue_proxy", "high_exposure", "zone_ppe_risk"]
    X = df[FEATURE_COLS + extra_cols]
    y = df["incident_occurred"]

    y_pred = model.predict(X)
    y_prob = model.predict_proba(X)[:, 1]

    metrics = {
        "accuracy":  round(accuracy_score(y, y_pred), 4),
        "precision": round(precision_score(y, y_pred), 4),
        "recall":    round(recall_score(y, y_pred), 4),
        "f1":        round(f1_score(y, y_pred), 4),
        "roc_auc":   round(roc_auc_score(y, y_prob), 4),
        "confusion_matrix": confusion_matrix(y, y_pred).tolist(),
        "classification_report": classification_report(y, y_pred, target_names=["No Incident", "Incident"]),
        "note": "Metrics computed on full synthetic dataset (not a held-out test set). For deployment evaluation use a real-world holdout.",
    }
    return metrics


if __name__ == "__main__":
    m = evaluate()
    for k, v in m.items():
        if k not in ("confusion_matrix", "classification_report"):
            print(f"{k}: {v}")
    print("\nClassification Report:\n", m["classification_report"])
