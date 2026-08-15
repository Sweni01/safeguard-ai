"""
XGBoost training pipeline for incident prediction.

Usage:
    python -m app.ml.train
"""
import os
import pickle
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, classification_report,
)
from xgboost import XGBClassifier

DATA_PATH  = os.path.join(os.path.dirname(__file__), "..", "..", "data", "training_data.csv")
MODEL_DIR  = os.path.join(os.path.dirname(__file__), "..", "..", "models")
MODEL_PATH = os.path.join(MODEL_DIR, "incident_predictor.pkl")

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
TARGET_COL = "incident_occurred"


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    # Derived features
    df["ppe_risk"]         = 100.0 - df["ppe_compliance"]
    df["fatigue_proxy"]    = df["work_duration_minutes"] / (df["break_count"].clip(lower=1) * 60)
    df["high_exposure"]    = (df["work_duration_minutes"] > 480).astype(int)
    df["zone_ppe_risk"]    = df["ppe_risk"] * df["zone_risk"] / 100.0
    return df


def train(data_path: str = DATA_PATH, model_path: str = MODEL_PATH) -> XGBClassifier:
    if not os.path.exists(data_path):
        print(f"Dataset not found at {data_path}. Generating synthetic data first...")
        from app.ml.generate_dataset import generate_dataset
        generate_dataset(output_path=data_path)

    df = pd.read_csv(data_path)
    df = engineer_features(df)

    extra_features = ["ppe_risk", "fatigue_proxy", "high_exposure", "zone_ppe_risk"]
    all_features = FEATURE_COLS + extra_features

    X = df[all_features]
    y = df[TARGET_COL]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    print(f"Training samples: {len(X_train)} | Test samples: {len(X_test)}")
    print(f"Class balance (train) — 0: {(y_train==0).sum()} | 1: {(y_train==1).sum()}")

    scale_pos_weight = (y_train == 0).sum() / max((y_train == 1).sum(), 1)

    model = XGBClassifier(
        n_estimators=200,
        max_depth=5,
        learning_rate=0.08,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=scale_pos_weight,
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
        n_jobs=-1,
    )
    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False,
    )

    # Evaluation
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]

    print("\n" + "=" * 60)
    print("  SAFEGUARD AI — Incident Predictor Evaluation")
    print("  NOTE: All metrics are based on SYNTHETIC training data")
    print("=" * 60)
    print(f"  Accuracy  : {accuracy_score(y_test, y_pred):.4f}")
    print(f"  Precision : {precision_score(y_test, y_pred):.4f}")
    print(f"  Recall    : {recall_score(y_test, y_pred):.4f}")
    print(f"  F1 Score  : {f1_score(y_test, y_pred):.4f}")
    print(f"  ROC-AUC   : {roc_auc_score(y_test, y_prob):.4f}")
    print("=" * 60)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["No Incident", "Incident"]))

    # Feature importance
    print("Top Feature Importances:")
    fi = dict(zip(all_features, model.feature_importances_))
    for feat, imp in sorted(fi.items(), key=lambda x: x[1], reverse=True)[:8]:
        print(f"  {feat:<35} {imp:.4f}")

    # Save model
    os.makedirs(MODEL_DIR, exist_ok=True)
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
    print(f"\nModel saved to: {model_path}")

    # Save feature importance CSV
    fi_path = os.path.join(MODEL_DIR, "feature_importance.csv")
    pd.DataFrame(fi.items(), columns=["feature", "importance"]) \
        .sort_values("importance", ascending=False) \
        .to_csv(fi_path, index=False)

    return model


if __name__ == "__main__":
    train()
