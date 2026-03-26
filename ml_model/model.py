"""
ml_model/model.py
Loads model.pkl and exposes predict_ckd_risk().
This file is imported by backend/main.py.
"""

import os
import pickle
import numpy as np
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model.pkl")

FEATURES = [
    "serum_creatinine",
    "hemoglobin",
    "blood_pressure",
    "albumin",
    "specific_gravity",
]

DEFAULTS = {
    "serum_creatinine": 1.0,
    "hemoglobin":       14.0,
    "blood_pressure":   80.0,
    "albumin":          0.0,
    "specific_gravity": 1.020,
}

_MODEL_CACHE = None


def get_model():
    global _MODEL_CACHE
    if _MODEL_CACHE is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"model.pkl not found at {MODEL_PATH}.\n"
                "Run this first:  python ml_model/train.py"
            )
        with open(MODEL_PATH, "rb") as f:
            _MODEL_CACHE = pickle.load(f)
    return _MODEL_CACHE


def predict_ckd_risk(data: dict) -> dict:
    """
    Predict CKD probability from clinical data dictionary.

    Args:
        data: dict containing any of the 5 feature keys.
              Missing keys fall back to healthy-adult defaults.

    Returns:
        {
          prediction  : "CKD Likely" | "CKD Unlikely"
          risk_score  : float 0-1   (probability of CKD)
          confidence  : float 0-1   (max class probability)
          risk_level  : "High" | "Moderate" | "Low"
        }
    """
    try:
        model = get_model()
    except FileNotFoundError as e:
        return {
            "prediction": "Model Error",
            "risk_score": 0.0,
            "confidence": 0.0,
            "risk_level": "Unknown",
            "error": str(e),
        }

    row = {feat: float(data.get(feat, DEFAULTS[feat])) for feat in FEATURES}
    X   = pd.DataFrame([row])

    proba      = model.predict_proba(X)[0]   # [P(Normal), P(CKD)]
    risk_score = float(proba[1])
    confidence = float(max(proba))

    if risk_score > 0.7:
        risk_level = "High"
    elif risk_score > 0.4:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    return {
        "prediction": "CKD Likely" if risk_score > 0.5 else "CKD Unlikely",
        "risk_score": risk_score,
        "confidence": confidence,
        "risk_level": risk_level,
    }