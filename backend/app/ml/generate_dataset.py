"""
Synthetic dataset generator for the XGBoost incident prediction model.
Generates 2000 worker-shift records with realistic feature distributions.

Usage:
    python -m app.ml.generate_dataset
"""
import os
import random
import numpy as np
import pandas as pd

RANDOM_SEED = 42
NUM_RECORDS = 2000
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "training_data.csv")

random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

DEPARTMENTS = ["Chemical Processing", "Pharmaceutical", "Manufacturing", "Quality Control", "Maintenance"]
SHIFTS = [0, 1, 2]  # DAY=0, EVENING=1, NIGHT=2
ZONE_RISK_LEVELS = [10, 20, 30, 45, 60, 75, 85]  # zone risk profile


def _generate_record(idx: int) -> dict:
    shift = random.choice(SHIFTS)
    department_idx = random.randint(0, 4)
    zone_risk = random.choice(ZONE_RISK_LEVELS)

    # Night shift workers are more fatigued
    fatigue_base = 0.15 if shift == 2 else 0.05

    work_duration = int(np.clip(np.random.normal(480, 90), 120, 780))  # minutes
    break_count   = max(0, int(np.random.normal(2, 1)))
    activity_level = round(np.clip(np.random.beta(2, 3), 0.05, 1.0), 3)

    # PPE compliance: 70–100 for most workers, lower tail for non-compliant
    if random.random() < 0.15:  # 15% chance of poor compliance
        ppe_compliance = round(np.clip(np.random.normal(55, 15), 0, 85), 1)
    else:
        ppe_compliance = round(np.clip(np.random.normal(90, 8), 60, 100), 1)

    unsafe_behavior = max(0, int(np.random.poisson(0.3 + (1 - ppe_compliance / 100) * 2)))
    restricted_events = max(0, int(np.random.poisson(0.1 + 0.3 * (zone_risk > 60))))
    environmental_risk = round(np.clip(np.random.normal(zone_risk, 10), 0, 100), 1)
    exposure_duration = work_duration
    previous_incidents = max(0, int(np.random.poisson(0.4 + department_idx * 0.1)))

    # Target: incident probability formula with controlled ~20% positive rate
    p_incident = (
        (1 - ppe_compliance / 100) * 0.35 +
        (work_duration / 780)       * 0.20 +
        (unsafe_behavior / 5)       * 0.20 * min(unsafe_behavior / 3, 1) +
        (environmental_risk / 100)  * 0.15 +
        (previous_incidents / 5)    * 0.10 +
        fatigue_base
    )
    p_incident = min(1.0, p_incident + random.gauss(0, 0.05))
    incident_occurred = int(random.random() < p_incident)

    return {
        "ppe_compliance":         ppe_compliance,
        "work_duration_minutes":  work_duration,
        "break_count":            break_count,
        "activity_level":         activity_level,
        "unsafe_behavior_count":  unsafe_behavior,
        "restricted_zone_events": restricted_events,
        "environmental_risk":     environmental_risk,
        "exposure_duration":      exposure_duration,
        "previous_incidents":     previous_incidents,
        "shift_encoded":          shift,
        "zone_risk":              float(zone_risk),
        "incident_occurred":      incident_occurred,
    }


def generate_dataset(n: int = NUM_RECORDS, output_path: str = OUTPUT_PATH) -> pd.DataFrame:
    records = [_generate_record(i) for i in range(n)]
    df = pd.DataFrame(records)

    # Print class distribution
    pos_rate = df["incident_occurred"].mean() * 100
    print(f"Generated {n} records | incident_occurred positive rate: {pos_rate:.1f}%")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Dataset saved to: {output_path}")
    return df


if __name__ == "__main__":
    generate_dataset()
