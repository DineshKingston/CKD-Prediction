import os
import pickle
import urllib.request

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

# ── Feature columns used by the model (must match predict.py) ──────────────
FEATURES = [
    "serum_creatinine",
    "hemoglobin",
    "blood_pressure",
    "albumin",
    "specific_gravity",
]

MODEL_DIR  = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(MODEL_DIR, "model.pkl")

# UCI CKD dataset URL (direct CSV link)
UCI_URL = (
    "https://archive.ics.uci.edu/ml/machine-learning-databases/"
    "00336/Chronic_KidneyDisease.rar"
)


# ── Data helpers ────────────────────────────────────────────────────────────

def load_uci_ckd(csv_path: str) -> tuple[pd.DataFrame, pd.Series]:
    """
    Load the UCI CKD dataset.
    Expects the CSV with the standard column naming used in the UCI repo
    (sc = serum creatinine, hemo = hemoglobin, etc.).
    """
    df = pd.read_csv(csv_path, na_values=["?", "\t?"])
    df.columns = df.columns.str.strip()

    col_map = {
        # UCI abbreviated → our feature names
        "sc":   "serum_creatinine",
        "hemo": "hemoglobin",
        "bp":   "blood_pressure",
        "al":   "albumin",
        "sg":   "specific_gravity",
        "class": "target",
    }
    df.rename(columns=col_map, inplace=True)

    # Encode target
    df["target"] = df["target"].str.strip().map({"ckd": 1, "notckd": 0})
    df = df[FEATURES + ["target"]].dropna()

    X = df[FEATURES].astype(float)
    y = df["target"].astype(int)
    return X, y


def create_synthetic_data(n_samples: int = 1000) -> tuple[pd.DataFrame, np.ndarray]:
    """
    High-fidelity synthetic CKD data that mirrors real clinical distributions.
    Used as fallback when UCI dataset is unavailable.
    """
    np.random.seed(42)
    half = n_samples // 2

    # Healthy profile
    h = pd.DataFrame({
        "serum_creatinine": np.clip(np.random.normal(0.9, 0.2, half), 0.5, 1.3),
        "hemoglobin":       np.clip(np.random.normal(15.0, 1.5, half), 13.0, 18.0),
        "blood_pressure":   np.clip(np.random.normal(70, 10, half), 60, 90),
        "albumin":          np.zeros(half),
        "specific_gravity": np.clip(np.random.normal(1.020, 0.005, half), 1.015, 1.025),
    })

    # CKD profile
    c = pd.DataFrame({
        "serum_creatinine": np.clip(np.random.normal(3.5, 1.5, half), 1.5, 10.0),
        "hemoglobin":       np.clip(np.random.normal(10.5, 1.5, half), 7.0, 12.0),
        "blood_pressure":   np.clip(np.random.normal(100, 15, half), 90, 180),
        "albumin":          np.random.choice([1, 2, 3, 4, 5], half).astype(float),
        "specific_gravity": np.clip(np.random.normal(1.010, 0.005, half), 1.005, 1.015),
    })

    X = pd.concat([h, c], ignore_index=True)
    y = np.array([0] * half + [1] * half)
    return X, y


# ── Training ────────────────────────────────────────────────────────────────

def train_and_save(csv_path: str | None = None) -> None:
    if csv_path and os.path.exists(csv_path):
        print(f"[INFO] Loading UCI CKD dataset from: {csv_path}")
        X, y = load_uci_ckd(csv_path)
        print(f"[INFO] Dataset loaded — {len(X)} samples, {y.sum()} CKD cases")
    else:
        print("[WARN] No dataset CSV found. Generating synthetic clinical data…")
        X, y = create_synthetic_data(n_samples=2000)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print("[INFO] Training Random Forest…")
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        min_samples_leaf=2,
        random_state=42,
        class_weight="balanced",
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    print(f"[INFO] Test Accuracy : {accuracy_score(y_test, y_pred):.4f}")
    print("[INFO] Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Normal", "CKD"]))

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)
    print(f"[SUCCESS] Model saved → {MODEL_PATH}")


if __name__ == "__main__":
    import sys
    csv = sys.argv[1] if len(sys.argv) > 1 else None
    train_and_save(csv)